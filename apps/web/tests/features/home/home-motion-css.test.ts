import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const here = path.dirname(fileURLToPath(import.meta.url))
const css = fs.readFileSync(path.resolve(here, '../../../src/styles/instrument.css'), 'utf8')

const REVEAL_TARGETS = [
  '.ni-home .ni-section-head',
  '.ni-home-lead',
  '.ni-home-row',
  '.ni-home-dispatch',
  '.ni-home-work',
]

const STAGGER_TARGETS = ['.ni-home-row', '.ni-home-dispatch', '.ni-home-work']

interface Rule {
  selectors: string[]
  body: string
}

function blockAfter(source: string, header: string, from = 0): { headerIndex: number; body: string } {
  const headerIndex = source.indexOf(header, from)
  if (headerIndex === -1) throw new Error(`Missing CSS block: ${header}`)
  const open = source.indexOf('{', headerIndex + header.length)
  if (open === -1) throw new Error(`Missing opening brace after: ${header}`)
  let depth = 0
  for (let index = open; index < source.length; index += 1) {
    const char = source[index]
    if (char === '{') depth += 1
    if (char === '}') {
      depth -= 1
      if (depth === 0) return { headerIndex, body: source.slice(open + 1, index) }
    }
  }
  throw new Error(`Unbalanced CSS block: ${header}`)
}

function blocksAfter(source: string, header: string): string[] {
  const bodies: string[] = []
  let from = 0
  for (;;) {
    const headerIndex = source.indexOf(header, from)
    if (headerIndex === -1) return bodies
    const { body } = blockAfter(source, header, from)
    bodies.push(body)
    from = headerIndex + header.length
  }
}

function rulesIn(source: string): Rule[] {
  const rules: Rule[] = []
  let cursor = 0
  for (;;) {
    const open = source.indexOf('{', cursor)
    if (open === -1) return rules
    const close = source.indexOf('}', open)
    if (close === -1) return rules
    rules.push({
      selectors: source
        .slice(cursor, open)
        .split(',')
        .map((selector) => selector.trim())
        .filter(Boolean),
      body: source.slice(open + 1, close).trim(),
    })
    cursor = close + 1
  }
}

function ruleMatching(source: string, selector: string): Rule | undefined {
  return rulesIn(source).find((rule) => rule.selectors.includes(selector))
}

const supports = blockAfter(css, '@supports (animation-timeline: view())')
const noPreference = blockAfter(supports.body, '@media (prefers-reduced-motion: no-preference)').body
const reduceBlocks = blocksAfter(css, '@media (prefers-reduced-motion: reduce)')

function reducedMotionRule(selector: string, bodyPart: string): Rule | undefined {
  for (const block of reduceBlocks) {
    const rule = ruleMatching(block, selector)
    if (rule?.body.includes(bodyPart)) return rule
  }
  return undefined
}

describe('homepage scroll-driven motion CSS', () => {
  it('defines the ni-home-reveal keyframes with a 14px rise and fade', () => {
    expect(css.match(/@keyframes\s+ni-home-reveal\s*\{/g) ?? []).toHaveLength(1)
    const frames = rulesIn(blockAfter(css, '@keyframes ni-home-reveal').body)
    const from = frames.find((frame) => frame.selectors.includes('from'))
    const to = frames.find((frame) => frame.selectors.includes('to'))

    expect(from?.body).toContain('opacity: 0;')
    expect(from?.body).toContain('transform: translateY(14px);')
    expect(to?.body).toContain('opacity: 1;')
    expect(to?.body).toContain('transform: translateY(0);')
  })

  it('keeps the reveal strictly behind the @supports and no-preference guards', () => {
    expect(css.match(/@supports\s*\(animation-timeline:\s*view\(\)\)/g) ?? []).toHaveLength(1)
    expect(supports.body.match(/@media\s*\(prefers-reduced-motion:\s*no-preference\)/g) ?? []).toHaveLength(1)

    // No reveal declaration leaks outside the guarded block.
    expect(css.match(/animation:\s*ni-home-reveal\b/g) ?? []).toHaveLength(1)
    expect(noPreference.match(/animation:\s*ni-home-reveal\b/g) ?? []).toHaveLength(1)
    expect(css.match(/animation-timeline:\s*view\(\);/g) ?? []).toHaveLength(1)
    expect(noPreference).toContain('animation-timeline: view();')

    // The reveal rule only animates; opacity and transform live in the keyframes.
    const shared = ruleMatching(noPreference, '.ni-home-lead')
    expect(shared).toBeDefined()
    expect(shared?.body).not.toContain('opacity')
    expect(shared?.body).not.toContain('transform')
  })

  it('applies the reveal to the five homepage targets with timeline and range after the shorthand', () => {
    const shared = ruleMatching(noPreference, '.ni-home .ni-section-head')
    expect(shared).toBeDefined()
    const selectors = shared?.selectors ?? []
    for (const target of REVEAL_TARGETS) expect(selectors).toContain(target)

    const body = shared?.body ?? ''
    expect(body).toContain('animation: ni-home-reveal linear both;')
    expect(body).toContain('animation-timeline: view();')
    expect(body).toContain('animation-range: entry 0% entry 24%;')
    expect(body.indexOf('animation: ni-home-reveal')).toBeLessThan(body.indexOf('animation-timeline: view();'))
    expect(body.indexOf('animation-timeline: view();')).toBeLessThan(
      body.indexOf('animation-range: entry 0% entry 24%;'),
    )
  })

  it('staggers rows, dispatches, and works 2–6 by +2% per position', () => {
    for (const target of STAGGER_TARGETS) {
      for (let position = 2; position <= 6; position += 1) {
        const selector = `${target}:nth-child(${position})`
        const rule = ruleMatching(noPreference, selector)
        expect(rule, selector).toBeDefined()
        const end = 24 + (position - 1) * 2
        expect(rule?.body, selector).toBe(`animation-range: entry 0% entry ${end}%;`)
      }
    }
  })

  it('disables every homepage reveal under prefers-reduced-motion: reduce', () => {
    const revealDisable = reduceBlocks
      .map((block) => ruleMatching(block, '.ni-home .ni-section-head'))
      .find((rule) => rule?.body.includes('animation: none'))
    expect(revealDisable).toBeDefined()
    const selectors = revealDisable?.selectors ?? []
    for (const target of REVEAL_TARGETS) expect(selectors).toContain(target)
  })

  it('disables the new homepage hover transforms and hero index fade under reduced motion', () => {
    expect(reducedMotionRule('.ni-home-row-link:hover', 'transform: none')).toBeDefined()
    expect(reducedMotionRule('.ni-home-row-link:focus-visible', 'transform: none')).toBeDefined()
    expect(reducedMotionRule('.ni-home-lead-link:hover .ni-home-lead-arrow', 'transform: none')).toBeDefined()
    expect(reducedMotionRule('.ni-home-lead-link:focus-visible .ni-home-lead-arrow', 'transform: none')).toBeDefined()
    expect(reducedMotionRule('.ni-home-dispatch-title:hover .ni-home-dispatch-go', 'transform: none')).toBeDefined()
    expect(
      reducedMotionRule('.ni-home-dispatch-title:focus-visible .ni-home-dispatch-go', 'transform: none'),
    ).toBeDefined()
    expect(reducedMotionRule('.ni-home-work:hover .ni-home-work-mat img', 'transform: none')).toBeDefined()
    expect(reducedMotionRule('.ni-home-work:focus-visible .ni-home-work-mat img', 'transform: none')).toBeDefined()
    expect(reducedMotionRule('.ni-hero-index', 'animation: none')).toBeDefined()
    expect(reducedMotionRule('.ni-hero-index-cell:hover .ni-hero-index-arrow', 'transform: none')).toBeDefined()
    expect(reducedMotionRule('.ni-hero-index-cell:focus-visible .ni-hero-index-arrow', 'transform: none')).toBeDefined()
  })
})

package main

import (
	"reflect"
	"strings"
	"testing"
)

func TestBuildRouterSystemPromptListsEveryGuest(t *testing.T) {
	prompt := buildRouterSystemPrompt()
	if !strings.Contains(prompt, "圆桌的主持人") || !strings.Contains(prompt, "只输出一行 JSON") {
		t.Fatalf("router prompt missing instructions: %s", prompt)
	}
	for _, id := range guestOrder {
		profile := guestProfiles[id]
		want := profile.ID + " | " + profile.NameZh + " | " + profile.NameEn + " | " + profile.FieldZh + " / " + profile.FieldEn
		if !strings.Contains(prompt, want) {
			t.Fatalf("router prompt missing roster line %q", want)
		}
	}
}

func TestBuildRouterMessages(t *testing.T) {
	history := []chatMessage{
		{Role: "user", Content: "聊聊怎么带团队"},
		{Role: "assistant", Content: "先看目标。", Guest: "zhang-yiming"},
		{Role: "user", Content: "那工程效率呢"},
	}
	messages := buildRouterMessages(history)
	if len(messages) != 2 {
		t.Fatalf("router messages = %d, want 2", len(messages))
	}
	if messages[0]["role"] != "system" || messages[1]["role"] != "user" {
		t.Fatalf("router roles = %v", messages)
	}
	userPrompt := messages[1]["content"]
	for _, want := range []string{"\"round\":2", "\"firstRound\":false", "第 2 轮，最多选 2 位", "张一鸣", "那工程效率呢"} {
		if !strings.Contains(userPrompt, want) {
			t.Fatalf("router user prompt missing %q: %s", want, userPrompt)
		}
	}
}

func TestBuildRouterMessagesFirstRoundAndTruncation(t *testing.T) {
	history := []chatMessage{{Role: "user", Content: "大家好"}}
	messages := buildRouterMessages(history)
	if !strings.Contains(messages[1]["content"], "\"firstRound\":true") || !strings.Contains(messages[1]["content"], "第一轮，最多选 1 位") {
		t.Fatalf("first round prompt = %s", messages[1]["content"])
	}

	many := make([]chatMessage, 0, maxRouterMessages+4)
	for index := 0; index < maxRouterMessages+4; index++ {
		message := chatMessage{Role: "user", Content: "消息"}
		if index%2 == 1 {
			message = chatMessage{Role: "assistant", Guest: "linus-torvalds", Content: "回复"}
		}
		many = append(many, message)
	}
	trimmed := buildRouterMessages(many)
	transcript := trimmed[1]["content"]
	if strings.Count(transcript, "消息")+strings.Count(transcript, "回复") > maxRouterMessages {
		t.Fatalf("router transcript not truncated: %s", transcript)
	}

	longHistory := []chatMessage{{Role: "user", Content: strings.Repeat("长", 5000)}}
	long := buildRouterMessages(longHistory)
	if strings.Count(long[1]["content"], "长") > 1002 {
		t.Fatalf("long message not truncated: %d", len(long[1]["content"]))
	}
}

func TestParseRouterResponse(t *testing.T) {
	cases := []struct {
		name       string
		raw        string
		firstRound bool
		wantIDs    []string
		wantRandom bool
		wantOK     bool
	}{
		{"plain", "{\"responders\":[\"steve-jobs\"]}", false, []string{"steve-jobs"}, false, true},
		{"fenced", "\n\x60\x60\x60json\n{\"responders\":[\"andrej-karpathy\",\"charlie-munger\"]}\n\x60\x60\x60", false, []string{"andrej-karpathy", "charlie-munger"}, false, true},
		{"first round keeps one", "{\"responders\":[\"steve-jobs\",\"charlie-munger\"]}", true, []string{"steve-jobs"}, false, true},
		{"dedupe and filter", "{\"responders\":[\"unknown\",\"Steve-Jobs\",\"steve-jobs\",\"charlie-munger\"]}", false, []string{"steve-jobs", "charlie-munger"}, false, true},
		{"random", "{\"responders\":[\"random\"]}", false, nil, true, true},
		{"random ignored when named", "{\"responders\":[\"random\",\"naval-ravikant\"]}", false, []string{"naval-ravikant"}, false, true},
		{"empty", "{\"responders\":[]}", false, nil, false, false},
		{"all unknown", "{\"responders\":[\"nobody\"]}", false, nil, false, false},
		{"no json", "我觉得应该让乔布斯说。", false, nil, false, false},
		{"bad json", "{\"responders\":[}", false, nil, false, false},
		{"blank", "", false, nil, false, false},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			ids, random, ok := parseRouterResponse(tc.raw, tc.firstRound)
			if ok != tc.wantOK || random != tc.wantRandom || !reflect.DeepEqual(ids, tc.wantIDs) {
				t.Fatalf("parseRouterResponse(%q) = %v, %v, %v; want %v, %v, %v", tc.raw, ids, random, ok, tc.wantIDs, tc.wantRandom, tc.wantOK)
			}
		})
	}
}

func TestMentionedGuestIDs(t *testing.T) {
	cases := []struct {
		name string
		text string
		want []string
	}{
		{"chinese full", "我想听听史蒂夫·乔布斯怎么看", []string{"steve-jobs"}},
		{"chinese short", "芒格会怎么想", []string{"charlie-munger"}},
		{"english full case-insensitive", "what would Steve Jobs say", []string{"steve-jobs"}},
		{"english short case-sensitive", "ask Jobs about it", []string{"steve-jobs"}},
		{"english short lowercase ignored", "I need jobs done", nil},
		{"word boundary prevents substring", "Musketeer", nil},
		{"mixed alias", "问问杨立昆吧", []string{"yann-lecun"}},
		{"no mention", "聊聊产品设计", nil},
		{"ordered by appearance", "先问芒格，再问马斯克", []string{"charlie-munger", "elon-musk"}},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			got := mentionedGuestIDs(tc.text)
			if len(got) == 0 && len(tc.want) == 0 {
				return
			}
			if !reflect.DeepEqual(got, tc.want) {
				t.Fatalf("mentionedGuestIDs(%q) = %v, want %v", tc.text, got, tc.want)
			}
		})
	}
}

func TestKeywordResponders(t *testing.T) {
	responders := keywordResponders("这个产品的交互设计该怎么砍功能", 2)
	if len(responders) == 0 || responders[0].ID != "steve-jobs" {
		t.Fatalf("keyword responders = %v, want steve-jobs first", responders)
	}
	if got := keywordResponders("聊聊大模型评测和数据集", 1); len(got) != 1 || got[0].ID != "andrej-karpathy" {
		t.Fatalf("mixed keyword responders = %v, want andrej-karpathy", got)
	}
	if got := keywordResponders("AI工程怎么做", 1); len(got) != 1 || got[0].ID != "andrej-karpathy" {
		t.Fatalf("case-insensitive mixed keyword responders = %v, want andrej-karpathy", got)
	}
	if got := keywordResponders("今天天气不错", 2); len(got) != 0 {
		t.Fatalf("unexpected keyword responders = %v", got)
	}
}

func TestRecentSpeakerIDsAndRandomResponder(t *testing.T) {
	history := []chatMessage{
		{Role: "user", Content: "hi"},
		{Role: "assistant", Content: "a", Guest: "steve-jobs"},
		{Role: "user", Content: "yo"},
		{Role: "assistant", Content: "b", Guest: "charlie-munger"},
		{Role: "user", Content: "again"},
		{Role: "assistant", Content: "c", Guest: "naval-ravikant"},
		{Role: "user", Content: "again"},
	}
	recent := recentSpeakerIDs(history)
	if _, ok := recent["naval-ravikant"]; !ok {
		t.Fatal("most recent speaker missing")
	}
	if _, ok := recent["charlie-munger"]; !ok {
		t.Fatal("second most recent speaker missing")
	}
	if len(recent) != 2 {
		t.Fatalf("recent speakers = %d, want 2", len(recent))
	}

	original := routerRandIntN
	t.Cleanup(func() { routerRandIntN = original })
	routerRandIntN = func(n int) int {
		if n != len(guestOrder)-2 {
			t.Fatalf("candidate count = %d, want %d", n, len(guestOrder)-2)
		}
		return n - 1
	}
	picked := randomResponder(history)
	if picked == nil || picked.ID == "naval-ravikant" || picked.ID == "charlie-munger" {
		t.Fatalf("randomResponder picked recent speaker: %v", picked)
	}
}

func TestChooseRespondersPriority(t *testing.T) {
	history := []chatMessage{{Role: "user", Content: "乔布斯和马斯克怎么看产品设计"}}
	responders := chooseResponders(history, "{\"responders\":[\"charlie-munger\"]}", nil)
	if len(responders) != 1 || responders[0].ID != "steve-jobs" {
		t.Fatalf("mentioned responders = %v, want steve-jobs", responders)
	}
	if len(responders) != 1 {
		t.Fatalf("first round mentioned responders = %d, want 1", len(responders))
	}

	plain := []chatMessage{{Role: "user", Content: "最近在想要不要换工作"}}
	responders = chooseResponders(plain, "{\"responders\":[\"zhang-xuefeng\"]}", nil)
	if len(responders) != 1 || responders[0].ID != "zhang-xuefeng" {
		t.Fatalf("router responders = %v, want zhang-xuefeng", responders)
	}

	responders = chooseResponders([]chatMessage{{Role: "user", Content: "怎么设计产品的交互"}}, "", errTestRouter)
	if len(responders) != 1 || responders[0].ID != "steve-jobs" {
		t.Fatalf("keyword fallback responders = %v, want steve-jobs", responders)
	}

	responders = chooseResponders([]chatMessage{{Role: "user", Content: "今天天气不错"}}, "???", nil)
	if len(responders) != 1 || guestProfiles[responders[0].ID] == nil {
		t.Fatalf("random fallback responders = %v", responders)
	}

	responders = chooseResponders([]chatMessage{{Role: "user", Content: "聊聊组织管理"}}, "{\"responders\":[\"zhang-yiming\",\"steve-jobs\"]}", nil)
	if len(responders) != 1 || responders[0].ID != "zhang-yiming" {
		t.Fatalf("first round router responders = %v", responders)
	}

	secondRound := []chatMessage{
		{Role: "user", Content: "聊聊组织管理"},
		{Role: "assistant", Content: "先看目标。", Guest: "zhang-yiming"},
		{Role: "user", Content: "那产品和工程怎么配合"},
	}
	responders = chooseResponders(secondRound, "{\"responders\":[\"steve-jobs\",\"elon-musk\"]}", nil)
	if len(responders) != 2 || responders[0].ID != "steve-jobs" || responders[1].ID != "elon-musk" {
		t.Fatalf("second round responders = %v", responders)
	}
}

var errTestRouter = &testRouterError{}

type testRouterError struct{}

func (*testRouterError) Error() string { return "router failed" }

func TestGuestsByIDs(t *testing.T) {
	responders := guestsByIDs([]string{"unknown", "steve-jobs", "steve-jobs", "elon-musk", "naval-ravikant"})
	if len(responders) != 2 || responders[0].ID != "steve-jobs" || responders[1].ID != "elon-musk" {
		t.Fatalf("guestsByIDs = %v", responders)
	}
}

func TestMaxGuestSystemRunes(t *testing.T) {
	if maxGuestSystemRunes() < 1000 {
		t.Fatalf("maxGuestSystemRunes = %d, suspiciously small", maxGuestSystemRunes())
	}
}

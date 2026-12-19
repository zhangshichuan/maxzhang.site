# Photography display copies: quality first, originals stay out of the cloud

Display copies of photographic works follow a visually lossless strategy: large WebP images at quality 95 with a 3000px long edge, thumbnails as WebP at quality 85 with an 800px long edge, all stripped of EXIF; originals (including RAW) are stored only locally with the site owner as the single source of truth. Capture time, location (GPS), and shooting parameters are extracted into SQLite during upload processing and displayed as text only.

Status: proposed

## Considered Options

- **Direct upload of untouched JPEGs**: zero re-encoding, but roughly an order of magnitude larger, and EXIF (including GPS) is exposed with the file.
- **Cloud-vendor image processing**: saves bandwidth but binds the site to vendor-specific capabilities, conflicting with the provider-decoupling goal.
- **AVIF variants**: higher compression, but high encoding and compatibility costs; can be added later as an incremental variant.

## Consequences

- A 3000px long edge covers the 4K display ceiling, with no visible quality loss on the web and manageable size per image.
- Cloud files carry no photographer privacy data (location, camera serial number, etc.), while shooting parameters can still be displayed on the detail page.
- If vendor data is lost, it can be restored by re-uploading from local originals.

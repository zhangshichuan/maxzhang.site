# Photography Works Module and Standalone Storage Service

The photography module uses a "work" as its content unit (one work can contain 1 to N photos, displayed as a carousel, sharing one caption and comment section), and needs upload, image processing, and object storage capabilities. For this purpose, we added a standalone NestJS storage service: it receives uploads, performs image processing, and reads from and writes to object storage; the web side continues to hold the SQLite metadata (works, captions, shooting parameters, comments). The storage service decouples its backend through a `StorageProvider` interface; v1 uses the server's local disk (no ICP filing required), while adapters for vendors such as Qiniu are kept for quick integration later, or even writing to multiple vendors simultaneously.

Status: proposed

## Considered Options

- **Direct browser-to-object-storage upload**: saves upload bandwidth, but processing must still pull the original image back to the server, adding callbacks, temporary objects, and extra traffic, with disproportionate complexity.
- **Web calls vendor SDKs directly**: vendor details would leak into the business layer, violating the decoupling goal.
- **Aggregating free tiers from multiple vendors**: permanent free tiers are limited, and access quality differs greatly between mainland China and international users; the user chose to start with a single backend while preserving extensibility.

## Consequences

- The upload path is fixed as: browser → Web server function (passphrase authentication) → internal storage service (API key) → Qiniu.
- A new Docker Compose service is added; it is reachable only on the internal network and does not expose a public port.
- Switching or adding vendors in the future only requires adding an adapter; the web side and processing logic remain unchanged.

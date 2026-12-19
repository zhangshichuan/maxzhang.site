# First backend for photography storage: server-local disk (Qiniu deferred)

Photography storage v1 uses the local adapter of `StorageProvider`, writing display copies to a server-local volume (`photos_data`) and serving them through the web app's same-origin proxy. The reason is that custom domains for object storage/CDN in mainland China generally require ICP filing, which the site owner currently cannot obtain; local disk requires zero filing and zero extra cost, and is already on the existing server.

Status: accepted

## Considered Options

- **Qiniu Kodo**: great pricing and experience in mainland China, but mainland CDN requires an ICP-filed domain, so it is not feasible for now; the adapter is already implemented and can be switched in once filing is ready.
- **Cloudflare R2 / Backblaze B2**: lower total cost, but direct connections from mainland China are unstable, and B2 registration requires a foreign-currency card.
- **Private GitHub repository**: suitable for offline backups, but cannot serve as a public origin (raw is only available for public repositories), and repositories have a hard size limit.

## Consequences

- Display copies are persisted in the `photos_data` volume, and deleting a work deletes the files as well; originals never land on the server, so the local copy remains the single source of truth.
- Switching to Qiniu or another vendor only requires changing `STORAGE_PROVIDER` and adding an adapter (already available); URLs in the DB are mapped on demand by the storage client.

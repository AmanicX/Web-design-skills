# Data and key decisions

List each field, classification (public, internal, personal, restricted), purpose, required recipients, storage/backup, access owner, retention trigger, deletion schedule and evidence. Drop unused fields before adding protections. Keep analytics optional and obtain consent where applicable. Test export authorization, revocation, deletion propagation through processors, logs and backup expiry, and how restored records are reconciled. Check current jurisdiction and sector requirements with accountable specialists; no automatic legal claims.

|Goal|Right tool|What remains|
|---|---|---|
|Protect traffic|Managed TLS with verified endpoints.|Servers see cleartext; inspect forwarding and logs.|
|Protect stolen media|Provider database, disk and backup encryption with scoped key access.|Authorized application can still read.|
|Verify passwords|Vetted adaptive hash such as Argon2id under current [guidance](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), unique library-managed salts, measured work factor, rehash plan. Use WP password APIs for WP.|Never reversible password encryption. Rate-limit and protect reset paths.|
|Verify authenticity|Provider signatures or maintained message authentication APIs with key separation.|Authentication doesn't hide content or prevent replay alone.|
|Protect particular fields from storage readers|Managed authenticated encryption (e.g. AES-GCM or ChaCha20-Poly1305 where supported) with vetted library and unique nonce per key.|Plan loss of search, service compromise and recovery.|
|Keep service unable to decrypt|Separately designed and reviewed client-held key architecture, device trust, sharing, verification, recovery and metadata model.|Neither TLS nor database encryption is end-to-end encryption.|

Default to managed storage protection when it satisfies the threat model. If field encryption is justified, define authenticated context (record, tenant, schema), key id/version, nonce, ciphertext and tag format using a reviewed envelope library. Use supported nonce generation and per-key limits, never static IVs. Fail closed on authentication failure. Test round trip, altered data rejection, wrong context, rotate keys for new writes, decrypt previous versions, rewrap or migrate with verified counts, restore backups before retiring old keys. No homegrown search crypto or encoding as encryption.

Keep secret manager or injected server configuration separate from encrypted data. Scope identities and audit reads. Never ship private keys in frontend bundles, source maps, models, HTML, history, URLs, screenshots or logs. Use synthetic accounts, redact identifiers and payloads before storing evidence. If exposure suspected, stop disclosure, notify owner for authorized rotation/revocation and containment; deleting a line does not revoke a credential.

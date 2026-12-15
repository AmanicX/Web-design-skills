# Defensive design

Baseline every site per [core](core.md). For accounts, APIs, personal data, payments, uploads, admin and tenants complete [threat record](../assets/threat.md), [data lifecycle](privacy.md) and [verification](defense.md). Use [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) 5.0.0 as a versioned baseline; recheck current release and applicability. Start with L1 review for low-risk surfaces, usually L2 for protected business data, scope L3 and specialist review for high-value or critical boundaries. Select actual requirement IDs from that version; record evidence and gaps per control, not a certification.

Trace asset → entry → actor → trust crossing → operation → data sink → dependent service. For each plausible failure record prevention, detection, recovery and residual harm. Include caches, files, background jobs, exports, support roles and recovery flows.

## Identity and permissions

* Use vetted framework sessions or supported identity provider flows. For OIDC use maintained clients, verified redirect URIs, state/nonce and PKCE as appropriate. For signed tokens pin expected algorithm and issuer keys, verify signature, issuer, audience, time and scope; plan expiry, rotation and revocation. Don't log tokens or persist long-lived bearer secrets in browser storage.
* Require suitable MFA/passkeys for privileged work. Reset via short-lived single-use proof, rate-limited generic responses and secure recovery. Renew session identifiers after login and privilege change. Define idle/absolute expiry, invalidate server-side on logout and relevant password/permission changes. Scope cookies narrowly, `Secure`, `HttpOnly` and explicit SameSite compatible with verified redirects. Use framework CSRF defenses on cookie-authenticated mutations; SameSite alone is insufficient.
* Resolve identity and membership on the server. Deny by default per route, action, object, field and tenant; check each item in bulk actions and again at asynchronous delivery. Never trust client roles, tenant, price, filesystem path or return URL. Database policies may reinforce checks; verify service identities and connection reuse. Hiding controls and CORS do not authorize requests.

## Boundaries and limits

|Boundary|Design requirement|Evidence|
|---|---|---|
|Input|Schema with types, allowed keys, lengths, range and business invariants; explicit field mapping, no deep merge of arbitrary prototypes.|Unexpected fields rejected with no partial write.|
|Output|Framework autoescape, `textContent`, contextual encoding and maintained sanitizer for approved rich HTML. Parameterized data access; no command strings, dynamic evaluation or untrusted object deserialization.|Literal text stays text, URL schemes allowed intentionally.|
|Files|Authorize before processing and download. Enforce count/size, type and decoded content, generated names, isolated non-executable storage, malware checks where warranted. Treat SVG/HTML as active. Bound extraction, reject links, traversal and excessive expansion.|Wrong type, over-limit, unauthorized read denied; metadata removed.|
|Outbound|Prefer fixed destinations, safe URL parser, validated scheme, host, port and resolved addresses, revalidate redirects or disallow. Block internal/metadata networks via egress policy, bound bytes/time.|Configured allowlist and simulated redirect denial, no arbitrary network calls.|
|API|Limit body, complexity, time, page size, concurrency, rate and resource usage. Restrict CORS origins, methods, headers and credentials. Return generic errors with opaque correlation.|Timeout/retry doesn't duplicate work or leak stack traces.|
|Webhook|Use provider-supported signature verification over expected raw payload, timestamp tolerance and persisted event deduplication before fulfillment.|Sandbox invalid/stale event ignored; repeat has one effect.|

## Browser and hosting

Verify production HTTPS, supported TLS and redirects with no mixed content. HSTS only after confirming every covered host and rollback implications; preload is a separate commitment. Build CSP from the actual origin inventory. Example report-only **starting point** for a self-contained page: `default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'`. Adapt for legitimate embeds, fonts, integrations, workers, decoders and requests. Use per-response nonces or hashes for necessary inline code, coordinate caches, review redacted reports then test enforcement. Do not blanket-enable unsafe directives to pass a demo. Choose correct MIME, `nosniff`, referrer policy, permissions policy and private/no-store behavior by sensitivity. Test response headers including errors/redirects and actual functionality through the final delivery layer.

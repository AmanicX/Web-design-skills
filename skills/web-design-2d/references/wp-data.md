# WordPress trust boundaries

Draw request → actor/site → capability **on this object** → schema → persistence → contextual output. Prefer core APIs for posts, registered meta, media, options/settings, users, terms and queries. Specify visibility, `show_in_rest`, type, single/multiple, sanitize and auth callbacks intentionally. Avoid exposing private fields through collections, embeds, feeds or search. For object writes confirm type, ownership policy, state and site before processing; restrict returned fields. Check error values.

Example read-only route for editors of ordinary posts in an owned plugin. The URL parameter is authoritative; don't let an unrelated query/body override its identity.

```php
add_action( 'rest_api_init', static function () {
    register_rest_route( 'fold/v1', '/review/(?P<id>[1-9][0-9]*)', array(
        'methods' => WP_REST_Server::READABLE,
        'args' => array( 'id' => array(
            'required' => true,
            'validate_callback' => static function ( $v ) {
                return false !== filter_var( $v, FILTER_VALIDATE_INT,
                    array( 'options' => array( 'min_range' => 1 ) ) );
            },
        ) ),
        'permission_callback' => static function ( WP_REST_Request $r ) {
            $id = (int) $r->get_url_params()['id'];
            return current_user_can( 'edit_post', $id ) && 'post' === get_post_type( $id );
        },
        'callback' => static function ( WP_REST_Request $r ) {
            $id = (int) $r->get_url_params()['id'];
            $response = new WP_REST_Response( array( 'id' => $id, 'state' => get_post_status( $id ) ) );
            $response->header( 'Cache-Control', 'private, no-store' );
            return $response;
        },
    ) );
} );
```

Use correct verbs for writes, explicit `permission_callback` even when intentionally public, application-level checks for every referenced child ID. For logged-in cookie REST requests use WP REST nonce mechanism (`X-WP-Nonce` for `wp_rest`) plus capabilities. Nonces help CSRF, are time-limited and reusable, **not** identity, replay defense or access control. Never expose credentials to public clients. Don't cache per-user nonce-bearing output across visitors.

|Boundary|Pattern|Prove in local WP|
|---|---|---|
|Admin form|POST, `wp_nonce_field()` / `check_admin_referer()` for action, separate `current_user_can()`, type check then `wp_unslash()` for slashed form input, schema validation, appropriate sanitization. `wp_safe_redirect()` then exit.|Wrong action, invalid type, revoked capability → no write.|
|AJAX|Authenticated `wp_ajax_…` with `check_ajax_referer()` and specific capability. Only intended public `nopriv` handlers; rate/size limits and real guest session protections where needed.|Logged-out request and other author denied private operation.|
|Query|WP_Query with constrained types/status/page size; reset postdata after secondary loop. If unavoidable `$wpdb->prepare()` placeholders for values, strict allowlist of trusted identifiers.|No hidden drafts; pagination counts and second loop correct.|
|Output|Late `esc_html()`, `esc_attr()`, `esc_url()`, `wp_kses_post()` only for intended limited markup. `wp_json_encode()` with correct enclosing context; prefer WP response APIs.|Special characters survive; no untrusted HTML, shortcode or script evaluation.|
|Files and remote|Core media/upload APIs plus type/content/size and capability, private storage if sensitive. Use `wp_safe_remote_get()` with narrow approved destinations, bounded redirects/time and network controls.|Denied hosts and private downloads fail closed. No arbitrary file paths or untrusted deserialization.|

Keep service secrets in protected server config, no sensitive payload logging. Use [defensive suite](defense.md) and test intended editor role, lesser role, anonymous, wrong object, multisite and expired state. If PHP isn't running, mark integration blocked.

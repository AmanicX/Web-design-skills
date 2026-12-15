<?php
/**
 * Plugin Name: Fold Note — local teaching example
 * Description: Renders a text-only disclosure in a Shortcode block.
 * Version: 1.0.0
 * License: MIT
 * Text Domain: fold-note
 */

defined( 'ABSPATH' ) || exit;

function wcstudy_fold_note( $atts, $content = null ) {
    $args = shortcode_atts(
        array( 'label' => __( 'Folding note', 'fold-note' ) ),
        $atts,
        'wcstudy_note'
    );
    if ( ! is_string( $args['label'] ) || ! is_string( $content ) ) {
        return '';
    }
    $label = sanitize_text_field( $args['label'] );
    $note  = sanitize_textarea_field( $content );
    if ( '' === $label || '' === $note ) {
        return '';
    }
    return sprintf(
        '<details class="wcstudy-note"><summary>%s</summary><p>%s</p></details>',
        esc_html( $label ),
        nl2br( esc_html( $note ) )
    );
}

function wcstudy_register_note() {
    add_shortcode( 'wcstudy_note', 'wcstudy_fold_note' );
}
add_action( 'init', 'wcstudy_register_note' );

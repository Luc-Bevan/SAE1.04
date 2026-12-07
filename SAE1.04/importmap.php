<?php

/**
 * Returns the importmap for this application.
 *
 * - "path" is a path inside the asset mapper system. Use the
 *     "debug:asset-map" command to see the full list of paths.
 *
 * - "entrypoint" (JavaScript only) set to true for any module that will
 *     be used as an "entrypoint" (and passed to the importmap() Twig function).
 *
 * The "importmap:require" command can be used to add new entries to this file.
 */
return [
    'app' => [
        'path' => './assets/app.js',
        'entrypoint' => true,
    ],
    '@hotwired/stimulus' => [
        'version' => '3.2.2',
    ],
    '@symfony/stimulus-bundle' => [
        'path' => './vendor/symfony/stimulus-bundle/assets/dist/loader.js',
    ],
    '@hotwired/turbo' => [
        'version' => '8.0.23',
    ],
    'bootstrap' => [
        'version' => '5.3.9',
    ],
    '@popperjs/core' => [
        'version' => '2.11.8',
    ],
    'bootswatch/dist/quartz/bootstrap.min.css' => [
        'version' => '5.3.8',
        'type' => 'css',
    ],
    '@tsparticles/engine' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/preset-snow' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/engine/browser/Core/Container.js' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/basic' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/palette-snowfall' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/updater-wobble' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/plugin-blend' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/shape-circle' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/plugin-hex-color' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/plugin-hsl-color' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/plugin-move' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/updater-opacity' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/updater-out-modes' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/updater-paint' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/plugin-rgb-color' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/updater-size' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/plugin-blend/browser/BlendPluginInstance.js' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/plugin-move/browser/MovePluginInstance.js' => [
        'version' => '4.6.0',
    ],
    '@tsparticles/animation-utils' => [
        'version' => '4.6.0',
    ],
];

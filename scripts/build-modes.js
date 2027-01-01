#!/usr/bin/env node
// Strips the inactive mode blocks from index.html based on SITE_MODE in
// site.config.js.
//
// Why: keeping more than one of #prelaunch-content, #launched-content and
// #closed-content in the deployed HTML creates contradictory signals for
// crawlers (several <h1> tags, a download CTA next to "Rebuy has closed").
// The deployed page must have exactly one narrative.
//
// Source repo keeps all sections (with HTML build markers around them) so
// local dev can preview each via the ?mode= URL param. The script only runs
// in CI deploy. Locally, run `make modes` to test the stripped output.

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const HTML_PATH = path.join(ROOT, 'index.html');
const PREVIEW_HTML_PATH = path.join(ROOT, 'index.preview.html');
const CONFIG_PATH = path.join(ROOT, 'site.config.js');

const MODES = ['prelaunch', 'launched', 'closed'];

function readSiteMode() {
  const src = fs.readFileSync(CONFIG_PATH, 'utf8');
  const match = src.match(/SITE_MODE:\s*["']([^"']+)["']/);
  if (!match) {
    throw new Error('build-modes: could not find SITE_MODE in site.config.js');
  }
  const mode = match[1];
  if (!MODES.includes(mode)) {
    throw new Error(`build-modes: unexpected SITE_MODE=${mode} (expected one of ${MODES.join(", ")})`);
  }
  return mode;
}

function stripBlock(html, name) {
  const startMarker = `<!--build:mode-${name}:start-->`;
  const endMarker = `<!--build:mode-${name}:end-->`;
  const startIdx = html.indexOf(startMarker);
  const endIdx = html.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1) {
    console.warn(`build-modes: markers for "${name}" not found — nothing to strip`);
    return html;
  }
  // Remove start..end inclusive plus the trailing newline if present.
  const sliceEnd = endIdx + endMarker.length;
  return html.slice(0, startIdx) + html.slice(sliceEnd).replace(/^\n/, '');
}

function unhide(html, mode) {
  // The surviving section must not start hidden. The .hidden class is only a
  // mode-switching guard for local dev; dropping it here means the section is
  // visible even if main.js fails.
  return html.replace(
    `<section id="${mode}-content" class="hidden">`,
    `<section id="${mode}-content">`
  );
}

function buildPreview(source) {
  // Preview file keeps BOTH mode sections so the team can flip between them
  // on production via ?mode=launched / ?mode=prelaunch. Crawlers must not
  // index this file (defeats the whole point of stripping the main page),
  // so we force `robots` to noindex,nofollow. robots.txt also disallows the
  // path as belt-and-suspenders for older bots.
  const preview = source.replace(
    /<meta name="robots" content="[^"]*">/,
    '<meta name="robots" content="noindex, nofollow">'
  );
  fs.writeFileSync(PREVIEW_HTML_PATH, preview);
  console.log('build-modes: wrote index.preview.html (all sections, noindex)');
}

function build() {
  const mode = readSiteMode();
  const source = fs.readFileSync(HTML_PATH, 'utf8');

  // Generate the preview first — it intentionally has both sections.
  buildPreview(source);

  // Then strip the inactive blocks from the production HTML.
  let html = source;
  for (const other of MODES.filter(m => m !== mode)) html = stripBlock(html, other);
  html = unhide(html, mode);

  fs.writeFileSync(HTML_PATH, html);
  console.log(`build-modes: SITE_MODE=${mode} — stripped the inactive sections from index.html`);
}

build();

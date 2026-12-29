/* Aorta — Linux download buttons.
 * Linux x86_64 -> AppImage (with .deb and portable .tar.gz alternatives in the setup panel).
 * A newer GitHub API release replaces the static metadata when it provides the
 * Linux assets; older, equal, or malformed API releases are ignored.
 */
(() => {
  const FALLBACK_VERSION = '0.1.5';
  const ASSETS = 'https://github.com/aarushvan/Aorta/releases/download/v' + FALLBACK_VERSION + '/';

  const PLATFORMS = {
    linux: {
      id: 'linux', label: 'download for Linux', tab: 'tab-linux',
      title: 'Aorta ' + FALLBACK_VERSION + ' AppImage for Linux x86_64',
      href: ASSETS + 'Aorta-' + FALLBACK_VERSION + '-x86_64.AppImage',
      note: 'detected linux · x86_64 AppImage',
    },
  };

  function detect() {
    const nav = window.navigator || {};
    const ua = String(nav.userAgent || '').toLowerCase();
    const hints = nav.userAgentData;
    const platform = String((hints && hints.platform) || nav.platform || '').toLowerCase();
    if (/android|cros/.test(ua)) return null;
    if (/linux (x86_64|amd64)/.test(platform + ' ' + ua)) return PLATFORMS.linux;
    return null;
  }

  const os = detect();
  const root = document.documentElement;
  const note = document.getElementById('os-note');

  function linuxNames(v) {
    return {
      appimage: 'Aorta-' + v + '-x86_64.AppImage',
      deb: 'aorta_' + v + '_amd64.deb',
      tar: 'Aorta-' + v + '-linux-x86_64.tar.gz',
      source: 'Aorta-' + v + '-source.zip',
      sums: 'SHA256SUMS.txt',
    };
  }

  function applyRelease({ tag, files }) {
    const v = tag.slice(1);
    const names = linuxNames(v);
    if (!Object.values(names).every((name) => files.get(name) > 0)) return;
    const prefix = 'https://github.com/aarushvan/Aorta/releases/download/';
    document.querySelectorAll('a[href^="' + prefix + '"]').forEach((link) => {
      const old = link.href.split('/').pop();
      const key = old.endsWith('.AppImage') ? 'appimage' : old.endsWith('.deb') ? 'deb' :
        old.endsWith('-linux-x86_64.tar.gz') ? 'tar' : old.endsWith('-source.zip') ? 'source' :
        old === names.sums ? 'sums' : null;
      if (!key || !names[key]) return;
      link.href = prefix + tag + '/' + names[key];
      if (link.title) link.title = link.title.replace(/\b\d+\.\d+\.\d+(?:\.\d+)?\b/, v);
    });
    document.querySelectorAll('[data-size]').forEach((el) => {
      const size = files.get(names[el.dataset.size]);
      if (!size) return;
      el.textContent = (size / 1048576).toFixed(2) + ' MiB';
    });
  }

  if (!os) {
    root.dataset.os = 'other';
    if (note) note.textContent = 'linux x86_64 build';
  } else {
    root.dataset.os = os.id;
    document.querySelectorAll('[data-download]').forEach((link) => {
      link.href = os.href;
      link.download = '';
      link.rel = 'noopener';
      link.title = os.title;
      const label = link.querySelector('.btn-label');
      if (label) label.textContent = os.label;
    });
    const tab = document.getElementById(os.tab);
    if (tab && tab.getAttribute('aria-selected') !== 'true') tab.click();
    if (note) note.textContent = os.note;
  }

  function parseVersion(tag) {
    const match = /^v(\d+)\.(\d+)\.(\d+)(?:\.(\d+))?$/.exec(tag || '');
    if (!match) return null;
    const parts = match.slice(1).map(part => Number(part ?? 0));
    return parts.every(Number.isSafeInteger) ? parts : null;
  }

  function isNewer(a, b) {
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return a[i] > b[i];
    }
    return false;
  }

  function validSize(size) {
    return Number.isSafeInteger(size) && size > 0;
  }

  // Retain the working static release if GitHub is unreachable, a release is
  // incomplete or malformed, or the API returns a release at or below the
  // static version (for example a stale cache or an older pinned tag).
  (async () => {
    try {
      const response = await fetch('https://api.github.com/repos/aarushvan/Aorta/releases/latest', {referrerPolicy: 'no-referrer'});
      if (!response.ok) return;
      const {tag_name: tag, assets} = await response.json();
      const version = parseVersion(tag);
      if (!version || !isNewer(version, parseVersion('v' + FALLBACK_VERSION))) return;
      if (!Array.isArray(assets)) return;

      const files = new Map();
      for (const asset of assets) {
        if (!asset || typeof asset.name !== 'string' || !asset.name || !validSize(asset.size)) return;
        files.set(asset.name, asset.size);
      }

      const v = tag.slice(1);
      const required = linuxNames(v);
      if (!Object.values(required).every((name) => files.get(name) > 0)) return;

      applyRelease({ tag, files });
    } catch { /* Offline and rate-limited visitors keep the HTML links. */ }
  })();
})();
(() => {
  const panel = document.getElementById('downloads');
  const output = document.getElementById('download-totals');
  let loading = false;
  async function load() {
    if (!panel.open || loading) return;
    loading = true;
    const rows = [];
    let total = 0;
    try {
      for (let page = 1; ; page++) {
        const response = await fetch('https://api.github.com/repos/aarushvan/Aorta/releases?per_page=100&page=' + page, {referrerPolicy: 'no-referrer'});
        if (!response.ok) throw Error();
        const releases = await response.json();
        for (const release of releases) {
          if (release.draft) continue;
          let linux = 0;
          for (const asset of release.assets) {
            if (/(?:\.AppImage|\.deb|linux-x86_64\.tar\.gz)$/i.test(asset.name)) {
              linux += asset.download_count;
              total += asset.download_count;
            }
          }
          rows.push(release.tag_name + ' · Linux ' + linux);
        }
        if (releases.length < 100) break;
      }
      output.style.whiteSpace = 'pre-line';
      output.textContent = [total.toLocaleString() + ' package downloads', ...rows].join('\n');
    } catch {
      loading = false;
      output.textContent = 'GitHub counts unavailable. Reopen to retry.';
    }
  }
  function reveal() {
    if (location.hash === '#downloads') panel.open = true;
  }
  panel.addEventListener('toggle', load);
  window.addEventListener('hashchange', reveal);
  reveal();
})();
// Wire download links to the latest GitHub release. Static fallbacks keep the
// page fully functional if the API is unreachable.
(function () {
  var fallback = {
    version: 'v0.0.1',
    apk: 'https://github.com/zuhayfaja/fork-duel/releases/latest/download/fork-duel-0.0.1-android.apk',
    sha: 'https://github.com/zuhayfaja/fork-duel/releases/latest/download/SHA256SUMS'
  };

  function apply(data) {
    var version = data && data.tag_name ? data.tag_name : fallback.version;
    var apk = fallback.apk;
    var sha = fallback.sha;

    if (data && data.assets && data.assets.length) {
      data.assets.forEach(function (asset) {
        if (/\.apk$/i.test(asset.name)) apk = asset.browser_download_url;
        if (/^SHA256SUMS$/i.test(asset.name)) sha = asset.browser_download_url;
      });
    }

    var btn = document.getElementById('download-btn');
    if (btn) {
      btn.href = apk;
      btn.setAttribute('download', '');
    }
    var shaLink = document.getElementById('sha-link');
    if (shaLink) shaLink.href = sha;
    var label = document.getElementById('version-label');
    if (label) label.textContent = version + ' · 217 MB · Android 12+';
  }

  fetch('https://api.github.com/repos/zuhayfaja/fork-duel/releases/latest', {
    headers: { Accept: 'application/vnd.github+json' }
  })
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(apply)
    .catch(function () { apply(null); });
})();

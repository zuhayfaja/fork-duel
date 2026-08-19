// Fork Duel site scripting: release wiring, codex/fighter injection,
// scroll reveal. No dependencies, degrades gracefully.
(function () {
  'use strict';

  /* ── Codex + fighters (names derived from the app's own asset set) ── */
  var CARDS = [
    'c01_cipher_initiate', 'c02_bit_shifter', 'c03_zk_monk', 'c04_obfuscated_drone',
    'c05_cryptic_strike', 'c06_packet_intercept', 'c07_null_pointer', 'c08_quantum_archon',
    'c09_spark_glitch', 'c10_thermal_hacker', 'c11_hash_splicer', 'c12_entropy_dragon',
    'c13_overclock_surge', 'c14_chain_detonation', 'c15_memory_leak', 'c16_void_singularity',
    'c17_aegis_squire', 'c18_protocol_warden', 'c19_node_architect', 'c20_genesis_sentinel',
    'c21_barrier_matrix', 'c22_consensus_pulse', 'c23_hard_fork_shield', 'c24_aether_sovereign'
  ];
  var FIGHTERS = [
    'avatar_f_hacker', 'avatar_f_stalker', 'avatar_f_valkyrie', 'avatar_f_warden',
    'avatar_m_cipher', 'avatar_m_engineer', 'avatar_m_ronin', 'avatar_m_titan',
    'avatar_x_archon', 'avatar_x_bot', 'avatar_x_glitch', 'avatar_x_zenith'
  ];

  function prettyName(file) {
    var rest = file.replace(/^(c\d+_|avatar_[fmx]_)/, '');
    return rest.split('_').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
  }

  function injectCodex() {
    var grid = document.getElementById('codex-grid');
    if (!grid) return;
    grid.innerHTML = CARDS.map(function (c) {
      return '<div class="card-tile" title="' + prettyName(c) + '">' +
        '<img src="assets/cards/' + c + '.svg" alt="' + prettyName(c) + '" loading="lazy">' +
        '<span><b>' + prettyName(c) + '</b></span></div>';
    }).join('');
  }

  function injectFighters() {
    var strip = document.getElementById('fighters');
    if (!strip) return;
    strip.innerHTML = FIGHTERS.map(function (a) {
      return '<div class="fighter"><img src="assets/avatars/' + a + '.svg" alt="' +
        prettyName(a) + '" loading="lazy"><span>' + prettyName(a) + '</span></div>';
    }).join('');
  }

  /* ── Latest-release wiring (static fallbacks keep links alive offline) ── */
  var FALLBACK = {
    version: 'v0.0.1',
    apk: 'https://github.com/zuhayfaja/fork-duel/releases/latest/download/fork-duel-0.0.1-android.apk',
    sha: 'https://github.com/zuhayfaja/fork-duel/releases/latest/download/SHA256SUMS',
    size: '217 MB'
  };

  function applyRelease(data) {
    var version = (data && data.tag_name) || FALLBACK.version;
    var apk = FALLBACK.apk;
    var sha = FALLBACK.sha;
    if (data && data.assets) {
      data.assets.forEach(function (asset) {
        if (/\.apk$/i.test(asset.name)) apk = asset.browser_download_url;
        if (/^SHA256SUMS$/i.test(asset.name)) sha = asset.browser_download_url;
      });
    }
    [['download-btn', 'version-chip'], ['download-btn-2', 'version-chip-2']].forEach(function (pair) {
      var btn = document.getElementById(pair[0]);
      var chip = document.getElementById(pair[1]);
      if (btn) { btn.href = apk; btn.setAttribute('download', ''); }
      if (chip) chip.textContent = version;
    });
    var shaLink = document.getElementById('sha-link');
    if (shaLink) shaLink.href = sha;
    var sizeChip = document.getElementById('size-chip');
    if (sizeChip) sizeChip.textContent = FALLBACK.size;
  }

  fetch('https://api.github.com/repos/zuhayfaja/fork-duel/releases/latest', {
    headers: { Accept: 'application/vnd.github+json' }
  })
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(applyRelease)
    .catch(function () { applyRelease(null); });

  /* ── Nav state + scroll reveal ── */
  var nav = document.getElementById('nav');
  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }

  injectCodex();
  injectFighters();
})();

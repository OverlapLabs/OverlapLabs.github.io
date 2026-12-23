/* Pre-launch download slots configuration.
 * Set enabled: true when desktop installers are shipped.
 * Append ?preview_download=1 to the URL for visual QA of download buttons.
 */
(function initVeonReleases() {
  const VEON_RELEASES = {
    enabled: false,
    version: '0.1.0-preview',
    url: '#download-preview',
    labels: {
      'zh-CN': {
        nav: '下载内测版',
        hero: '下载桌面内测版',
        closing: '下载 Veon 桌面端'
      },
      en: {
        nav: 'Download',
        hero: 'Download Desktop Preview',
        closing: 'Download Veon Desktop'
      }
    }
  };

  function isPreviewForced() {
    try {
      return new URLSearchParams(window.location.search).get('preview_download') === '1';
    } catch (_) {
      return false;
    }
  }

  function renderReleaseSlots(lang) {
    const active = VEON_RELEASES.enabled || isPreviewForced();
    document.documentElement.classList.toggle('has-downloads', active);
    const dict = VEON_RELEASES.labels[lang] || VEON_RELEASES.labels['zh-CN'];

    document.querySelectorAll('[data-release-slot]').forEach((slot) => {
      const kind = slot.getAttribute('data-release-slot');
      slot.innerHTML = '';
      if (!active) return;

      const link = document.createElement('a');
      link.href = VEON_RELEASES.url;
      link.textContent = dict[kind] || dict.hero;
      link.className = kind === 'nav' ? 'nav-cta' : 'btn btn-primary';
      if (isPreviewForced() && !VEON_RELEASES.enabled) {
        link.addEventListener('click', (e) => {
          e.preventDefault();
        });
      }
      slot.appendChild(link);
    });
  }

  window.VeonReleases = {
    render: renderReleaseSlots
  };
})();

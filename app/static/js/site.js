document.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.querySelector('.theme-toggle');
  const root = document.documentElement;

  const updateThemeToggle = () => {
    if (!themeToggle) return;
    const isDark = root.dataset.theme === 'dark';
    const icon = themeToggle.querySelector('i');
    const label = themeToggle.querySelector('span');
    const actionLabel = isDark ? 'Ativar tema claro' : 'Ativar tema escuro';

    themeToggle.setAttribute('aria-label', actionLabel);
    themeToggle.setAttribute('title', actionLabel);
    if (icon) icon.className = isDark ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
    if (label) label.textContent = isDark ? 'Tema claro' : 'Tema escuro';
  };

  updateThemeToggle();
  themeToggle?.addEventListener('click', () => {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = nextTheme;
    try { localStorage.setItem('eu-te-apresento-foz-theme', nextTheme); } catch (error) {}
    updateThemeToggle();
  });

  const menuToggle = document.querySelector('[data-menu-toggle]');
  const menuPanel = document.querySelector('[data-menu-panel]');
  menuToggle?.addEventListener('click', () => {
    const isOpen = menuPanel?.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(Boolean(isOpen)));
    menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
  });

  // Comparador controlado: o movimento acontece apenas ao clicar/arrastar a
  // barra ou usar setas do teclado. Permite revelar 0% ou 100% das fotos.
  document.querySelectorAll('[data-before-after]').forEach((card) => {
    const range = card.querySelector('[data-compare-range]');
    const viewer = card.querySelector('.ed-compare');
    if (!range || !viewer) return;
    const update = () => {
      const percent = Number(range.value);
      viewer.style.setProperty('--split', `${percent}%`);
      range.setAttribute('aria-valuetext', `${percent}% da imagem atual visível`);
    };
    range.addEventListener('input', update);
    update();
  });

  // Erro de imagem: a interface sinaliza explicitamente o arquivo ausente.
  document.querySelectorAll('[data-photo-fallback]').forEach((img) => {
    const showMissing = () => img.classList.add('is-missing');
    img.addEventListener('error', showMissing);
    if (img.complete && img.naturalWidth === 0) showMissing();
  });

  // Lightbox responsivo: sem bibliotecas ou dependências externas.
  const dialog = document.querySelector('[data-gallery-dialog]');
  const photoButtons = [...document.querySelectorAll('[data-photo-open]')];
  if (dialog && photoButtons.length) {
    const full = dialog.querySelector('[data-photo-expanded]');
    const title = dialog.querySelector('[data-photo-title]');
    const caption = dialog.querySelector('[data-photo-caption]');
    const meta = dialog.querySelector('[data-photo-meta]');
    const link = dialog.querySelector('[data-photo-original]');
    let current = 0;
    const open = (index) => {
      current = (index + photoButtons.length) % photoButtons.length;
      const photo = photoButtons[current];
      const path = photo.dataset.full || '';
      full.src = path;
      full.alt = photo.dataset.title || 'Fotografia do acervo';
      title.textContent = photo.dataset.title || '';
      caption.textContent = photo.dataset.caption || '';
      meta.textContent = [photo.dataset.year, photo.dataset.location].filter(Boolean).join(' · ') || 'Acervo de Foz do Iguaçu';
      link.href = path;
      if (!dialog.open) dialog.showModal();
    };
    photoButtons.forEach((photo, index) => photo.addEventListener('click', () => open(index)));
    dialog.querySelector('[data-photo-close]')?.addEventListener('click', () => dialog.close());
    dialog.querySelector('[data-photo-prev]')?.addEventListener('click', () => open(current - 1));
    dialog.querySelector('[data-photo-next]')?.addEventListener('click', () => open(current + 1));
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') { event.preventDefault(); open(current + 1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); open(current - 1); }
    });
  }

  document.querySelectorAll('[data-share-page]').forEach((btn) => btn.addEventListener('click', async () => {
    const original = btn.innerHTML;
    try {
      if (navigator.share) await navigator.share({ title: document.title, url: location.href });
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(location.href);
        btn.textContent = 'Link copiado!';
      } else {
        btn.textContent = 'Copie o endereço do navegador';
      }
    } catch (error) { /* Cancelamento normal pelo visitante */ }
    if (btn.textContent !== original && !navigator.share) {
      setTimeout(() => { btn.innerHTML = original; }, 2500);
    }
  }));
});

(function () {
  const cfg = window.__SITE_ANALYTICS__;
  if (!cfg || !cfg.endpoint || !window.fetch) return;
  try {
    if (!window.localStorage || !window.sessionStorage) return;
    // Alguns navegadores bloqueiam storage no modo privado; neste caso não
    // interrompemos os recursos interativos do site.
  } catch (error) { return; }

  const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  const visitorKey = 'mv_visitor_id';
  const sessionKey = 'mv_session_id';
  const startedAtKey = 'mv_session_started_at';

  let visitorId = localStorage.getItem(visitorKey);
  let isNewUser = false;
  if (!visitorId) {
    visitorId = uid();
    localStorage.setItem(visitorKey, visitorId);
    isNewUser = true;
  }

  let sessionId = sessionStorage.getItem(sessionKey);
  if (!sessionId) {
    sessionId = uid();
    sessionStorage.setItem(sessionKey, sessionId);
    sessionStorage.setItem(startedAtKey, String(Date.now()));
  }

  const send = (eventName, durationSeconds = 0) => {
    const payload = {
      event: eventName,
      session_id: sessionId,
      visitor_id: visitorId,
      page_path: cfg.path || window.location.pathname,
      referrer: document.referrer || '',
      duration_seconds: durationSeconds,
      is_new_user: isNewUser,
    };
    const body = JSON.stringify(payload);
    if (navigator.sendBeacon && eventName === 'heartbeat') {
      navigator.sendBeacon(cfg.endpoint, new Blob([body], { type: 'application/json' }));
      return;
    }
    fetch(cfg.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
      credentials: 'same-origin',
    }).catch(() => {});
  };

  send('pageview', 0);

  const flushDuration = () => {
    const startedAt = parseInt(sessionStorage.getItem(startedAtKey) || String(Date.now()), 10);
    const seconds = Math.max(0, Math.round((Date.now() - startedAt) / 1000));
    send('heartbeat', seconds);
  };

  window.addEventListener('beforeunload', flushDuration);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushDuration();
  });
})();

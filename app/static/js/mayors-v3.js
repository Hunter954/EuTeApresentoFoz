/* Interação progressiva da linha do tempo: conteúdo acessível mesmo sem JavaScript. */
(() => {
  'use strict';
  const list = document.querySelector('#ft-timeline');
  const dataNode = document.querySelector('#ft-profile-data');
  if (!list || !dataNode) return;

  let profiles;
  try { profiles = JSON.parse(dataNode.textContent); }
  catch (_) { return; }
  const lookup = new Map(profiles.map(profile => [String(profile.id), profile]));
  const entries = Array.from(list.querySelectorAll('[data-mandate-id]'));
  const feature = document.querySelector('#prefeito-em-destaque');
  const imageWrap = document.querySelector('#ft-feature-image-wrap');
  const more = document.querySelector('#ft-load-more');
  let visibleCount = 5;

  const put = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
  const updateVisible = () => {
    entries.forEach((entry, i) => { entry.hidden = i >= visibleCount; });
    if (more) more.hidden = visibleCount >= entries.length;
  };
  function selectMandate(id, adjustUrl = true) {
    const data = lookup.get(String(id));
    if (!data || !feature || !imageWrap) return;
    put('ft-feature-name', data.name);
    put('ft-feature-dates', `${data.start} – ${data.end}`);
    put('ft-feature-party', data.party || 'Partido não informado');
    put('ft-feature-kind', data.kind);
    put('ft-feature-bio', data.bio.length > 355 ? `${data.bio.slice(0, 354).trimEnd()}…` : (data.bio || 'A biografia deste mandato ainda está sendo documentada.'));
    const action = document.querySelector('#ft-feature-action');
    if (action) action.href = data.detail_url;
    const currentImage = imageWrap.querySelector('img');
    if (data.portrait) {
      if (currentImage) {
        currentImage.src = data.portrait;
        currentImage.alt = `Retrato de ${data.name}`;
      } else {
        imageWrap.replaceChildren();
        const img = document.createElement('img');
        img.id = 'ft-feature-image';
        img.src = data.portrait;
        img.alt = `Retrato de ${data.name}`;
        img.decoding = 'async';
        imageWrap.append(img);
      }
    } else {
      imageWrap.replaceChildren();
      const placeholder = document.createElement('div');
      placeholder.id = 'ft-feature-placeholder';
      placeholder.className = 'ft-photo-placeholder';
      placeholder.setAttribute('role', 'img');
      placeholder.setAttribute('aria-label', 'Retrato não disponível');
      const ico = document.createElement('i'); ico.className = 'bi bi-person-vcard'; ico.setAttribute('aria-hidden', 'true');
      const t = document.createElement('span'); t.textContent = 'Foto histórica não disponível';
      placeholder.append(ico, t); imageWrap.append(placeholder);
    }
    entries.forEach((entry, index) => {
      const selected = entry.dataset.mandateId === String(id);
      entry.classList.toggle('is-selected', selected);
      const link = entry.querySelector('[data-mandate-select]');
      if (link) {
        if (selected) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
      if (selected && index >= visibleCount) visibleCount = index + 1;
    });
    updateVisible();
    if (adjustUrl && window.history && window.URL) {
      const url = new URL(window.location.href);
      url.searchParams.set('mandato', String(id));
      window.history.replaceState({}, '', url);
    }
  }
  // Exibe inicialmente cinco; amplia se a URL apontar para um mandato posterior.
  const selectedIndex = entries.findIndex(entry => entry.classList.contains('is-selected'));
  if (selectedIndex >= 5) visibleCount = selectedIndex + 1;
  updateVisible();
  list.addEventListener('click', event => {
    const link = event.target.closest('[data-mandate-select]');
    if (!link || !list.contains(link)) return;
    event.preventDefault();
    selectMandate(link.dataset.mandateSelect);
    // No celular, após tocar em um mandato, priorizar o retrato e a ficha completos.
    if (window.matchMedia('(max-width: 900px)').matches) {
      feature.scrollIntoView({behavior:'smooth',block:'start'});
    }
  });
  if (more) more.addEventListener('click', () => { visibleCount += 5; updateVisible(); });
})();

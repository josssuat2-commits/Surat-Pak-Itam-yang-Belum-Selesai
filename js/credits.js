document.addEventListener('DOMContentLoaded', () => {
  if (!document.body.matches('.page-surat, .page-surat-terbuka, .page-kotak')) return;
  const data = window.SawahluntoCreditsData;
  if (!data) return;
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'credits-trigger';
  trigger.textContent = 'i';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', 'creditsDialog');
  const dialog = document.createElement('dialog');
  dialog.id = 'creditsDialog';
  dialog.className = 'credits-dialog';
  dialog.setAttribute('aria-labelledby', 'creditsTitle');
  dialog.innerHTML = `<header class="credits-header"><div><p class="credits-eyebrow"></p><h2 id="creditsTitle"></h2><p class="credits-intro"></p></div><button type="button" class="credits-close" data-credits-close>×</button></header><div class="credits-body" tabindex="0"></div><footer class="credits-footer"><p class="credits-status"></p><button type="button" data-credits-close class="credits-done"></button></footer>`;
  document.body.append(trigger, dialog);
  let previousOverflow = '';
  const hasPopup = () => !!document.querySelector('dialog[open], .inspection-modal-overlay.active');
  function syncTrigger() { trigger.hidden = hasPopup(); }
  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function render() {
    const en = window.SawahluntoLanguage?.() === 'en';
    const index = en ? 1 : 0;
    const t = (id, english) => en ? english : id;
    const title = t('Kredit & Sumber Rujukan', 'Credits & References');
    trigger.title = title;
    trigger.setAttribute('aria-label', title);
    dialog.querySelector('#creditsTitle').textContent = title;
    dialog.querySelector('.credits-eyebrow').textContent = t('Surat Pak Itam yang Belum Selesai', 'Pak Itam’s Unfinished Letter');
    dialog.querySelector('.credits-intro').textContent = t('Sumber dan kredit aset visual serta audio dalam penjelajahan Sawahlunto.', 'Sources and credits for the visual and audio assets used in this Sawahlunto experience.');
    dialog.querySelector('.credits-close').setAttribute('aria-label', t('Tutup kredit', 'Close credits'));
    dialog.querySelector('.credits-done').textContent = t('Tutup Jendela', 'Close Window');
    dialog.querySelector('.credits-status').textContent = t('Kredit berdasarkan daftar aset proyek.', 'Credits from the project asset register.');
    const body = dialog.querySelector('.credits-body');
    const scroll = body.scrollTop;
    body.replaceChildren();
    const note = element('div', 'credits-note');
    note.append(element('h3', '', t('Tentang kredit', 'About these credits')),
      element('p', '', t('Aset berasal dari karya tim dan sumber eksternal. Beberapa visual disunting dengan bantuan AI. Hak cipta karya asli tetap pada pemegang hak masing-masing; penggunaan mengikuti ketentuan sumber.', 'Assets come from the team and external sources. Some visuals were edited with AI assistance. Original copyright remains with the respective rights holders; use is subject to the source terms.')));
    body.append(note);
    function link(label, url) {
      if (!url || !['https:', 'http:'].includes(new URL(url).protocol)) return element('span', '', label);
      const anchor = element('a', '', label);
      anchor.href = url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      return anchor;
    }
    const groups = [
      [t('01 / Aset Visual', '01 / Visual Assets'), data.assets.filter(asset => !asset.file.endsWith('.mp3'))],
      [t('02 / Musik Latar & Efek Suara', '02 / Background Music & Sound Effects'), data.assets.filter(asset => asset.file.endsWith('.mp3'))]
    ];
    for (const [title, assets] of groups) {
      const sourced = assets.filter(asset => asset.source.trim());
      if (!sourced.length) continue;
      const section = element('section', 'credits-section');
      section.append(element('h3', 'credits-section-title', title));
      const grid = element('div', 'credits-grid');
      for (const asset of sourced) {
        const card = element('article', 'credits-card');
        card.append(element('h4', '', asset.file));
        const source = element('p', 'credits-source');
        source.append(link(asset.source, asset.url));
        card.append(source);
        if (asset.creator) {
          const creator = element('p', 'credits-creator');
          creator.append(link(asset.creator, asset.creatorUrl));
          card.append(creator);
        }
        if (asset.note) card.append(element('p', 'credits-asset-note', asset.note));
        if (asset.licenseUrl) card.append(link(t('Ketentuan lisensi', 'License terms'), asset.licenseUrl));
        grid.append(card);
      }
      section.append(grid);
      body.append(section);
    }
    body.scrollTop = scroll;
  }
  trigger.addEventListener('click', () => {
    if (hasPopup()) return;
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    syncTrigger();
  });
  dialog.querySelectorAll('[data-credits-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = previousOverflow;
    syncTrigger();
    if (!trigger.hidden) trigger.focus();
  });
  new MutationObserver(syncTrigger).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'open'] });
  document.addEventListener('sawahlunto:language', render);
  window.addEventListener('pageshow', syncTrigger);
  render();
  syncTrigger();
});

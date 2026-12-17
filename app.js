'use strict';

const menu = document.querySelector('#menu-toggle');
const navigation = document.querySelector('#nav');

function setMenu(open) {
  navigation.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Zatvori meni' : 'Otvori meni');
}

menu.addEventListener('click', () => setMenu(!navigation.classList.contains('expanded')));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') setMenu(false);
});

const portfolio = [
  {file:'branik.webp', title:'Sanacija zadnjeg branika'},
  {file:'vrata.webp', title:'Popravka udubljenja na vratima'},
  {file:'bok.webp', title:'Sanacija zadnjeg boka'},
  {file:'prednji-dio.webp', title:'Obnova prednjeg dijela'},
  {file:'vrata-i-lak.webp', title:'Popravka i lakiranje vrata'},
];

const lightbox = document.querySelector('#lightbox');
const gallery = document.querySelector('#gallery');

for (const work of portfolio) {
  const figure = document.createElement('figure');
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', `Uvećaj: ${work.title}`);
  const image = document.createElement('img');
  image.src = `assets/${work.file}`;
  image.alt = work.title;
  image.loading = 'lazy';
  const caption = document.createElement('figcaption');
  caption.textContent = work.title;
  button.append(image);
  figure.append(button, caption);
  gallery.append(figure);
  button.addEventListener('click', () => {
    const large = document.querySelector('#large-photo');
    large.src = image.src;
    large.alt = work.title;
    document.querySelector('#photo-title').textContent = work.title;
    lightbox.showModal();
  });
}

const quote = document.querySelector('#quote');
const form = document.querySelector('#estimate-form');
const draft = document.querySelector('#draft');
const draftText = document.querySelector('#draft-text');
const whatsapp = document.querySelector('#whatsapp');
const photoStatus = document.querySelector('#photo-status');
const copyStatus = document.querySelector('#copy-status');
const service = document.querySelector('#service');
const photos = [];

function showForm() {
  form.hidden = false;
  draft.hidden = true;
  copyStatus.textContent = '';
}

document.querySelectorAll('[data-quote]').forEach(button => {
  button.addEventListener('click', () => {
    setMenu(false);
    if (button.dataset.service) service.value = button.dataset.service;
    showForm();
    quote.showModal();
    quote.scrollTop = 0;
    service.focus();
  });
});

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
});

function renderPhotos() {
  const list = document.querySelector('#photo-list');
  list.replaceChildren();
  photos.forEach((photo, index) => {
    const preview = document.createElement('figure');
    const image = document.createElement('img');
    image.src = photo.url;
    image.alt = `Odabrana fotografija ${index + 1}`;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Ukloni fotografiju ${index + 1}`);
    remove.addEventListener('click', () => {
      URL.revokeObjectURL(photo.url);
      photos.splice(index, 1);
      photoStatus.textContent = '';
      renderPhotos();
      document.querySelector('#photos').focus();
    });
    preview.append(image, remove);
    list.append(preview);
  });
}

document.querySelector('#photos').addEventListener('change', ({ target }) => {
  const selected = Array.from(target.files);
  target.value = '';
  if (selected.length === 0) return;
  if (selected.length + photos.length > 3) {
    photoStatus.textContent = 'Možete odabrati najviše tri fotografije.';
    return;
  }
  if (selected.some(file => !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024)) {
    photoStatus.textContent = 'Odaberite JPG, PNG ili WebP do 8 MB po fotografiji.';
    return;
  }
  selected.forEach(file => photos.push({url:URL.createObjectURL(file)}));
  photoStatus.textContent = '';
  renderPhotos();
});

form.addEventListener('input', event => event.target.setCustomValidity?.(''));
form.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(form);
  const value = name => String(fields.get(name) ?? '').trim();
  for (const [name, message] of [['vehicle','Unesite marku i model vozila.'], ['description','Opišite oštećenje ili simptom.']]) {
    if (value(name)) continue;
    const control = form.elements.namedItem(name);
    control.setCustomValidity(message);
    control.reportValidity();
    return;
  }
  const message = [
    'Pozdrav, zanima me procjena vozila.',
    `Usluga: ${value('service')}`,
    `Vozilo: ${value('vehicle')}${value('year') ? ` (${value('year')})` : ''}`,
    value('part') && `Dio vozila: ${value('part')}`,
    `Vozilo je u voznom stanju: ${value('driveable')}`,
    `Opis: ${value('description')}`,
    value('time') && `Termin koji mi odgovara: ${value('time')}`,
  ].filter(Boolean).join('\n');
  draftText.textContent = message;
  whatsapp.href = `https://wa.me/38761771161?text=${encodeURIComponent(message)}`;
  form.hidden = true;
  draft.hidden = false;
  document.querySelector('#draft-title').focus();
});

document.querySelector('#edit').addEventListener('click', () => {
  showForm();
  service.focus();
});

document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draftText.textContent);
    copyStatus.textContent = 'Poruka je kopirana.';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(draftText);
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = 'Poruka je označena za ručno kopiranje.';
  }
});

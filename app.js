'use strict';

const services = [
  { id: 'signage', name: 'Signage Solutions' },
  { id: 'offset-printing', name: 'Offset Printing Services' },
  { id: 'paper-bags', name: 'Paper Bag Services' },
  { id: 'corrugated', name: 'Custom Corrugated Products' },
  { id: 'paper-products', name: 'Paper Products' },
];

const categories = [
  ['all', 'All'],
  ['paper-bags', 'Paper Bags'],
  ['boxes', 'Food Board & Corrugated Boxes'],
  ['sandwich-paper', 'Sandwich Paper'],
  ['offset', 'Offset Printing'],
  ['stickers', 'Sticker Printing'],
  ['paper-cup', 'Paper Cup'],
  ['plastic-bags', 'Plastic Bags'],
  ['signage', 'Signage Solutions'],
  ['paper-pouch', 'Paper Pouch'],
];
const categoryNames = new Map(categories);

const products = [
  {
    category: 'paper-bags', name: 'Branded Paper Bags',
    description: 'Custom paper bags for retail, takeaway and branded events.',
    options: ['Small', 'Medium', 'Large'],
  },
  {
    category: 'boxes', name: 'Custom Paper Boxes',
    description: 'Printed food board and corrugated boxes for food, retail and gifts.',
    options: ['Food Box', 'Gift Box', 'Retail Box'],
  },
  {
    category: 'sandwich-paper', name: 'Printed Sandwich Paper',
    description: 'Custom-printed wrapping paper for sandwiches, burgers and takeaway food.',
  },
  {
    category: 'offset', name: 'Offset Printing',
    description: 'Printed menus, placemats, brochures and other business materials.',
    options: ['Menus', 'Placemats', 'Brochures', 'Business Cards'],
  },
  {
    category: 'stickers', name: 'Custom Stickers & Labels', image: 'assets/stickers.webp',
    description: 'Custom stickers and labels for products, packaging and promotions.',
    options: ['Die-Cut', 'Roll', 'Sheet', 'Vinyl'],
  },
  {
    category: 'paper-cup', name: 'Custom Paper Cups',
    description: 'Custom-printed paper cups for cafés, takeaway drinks and events.',
    options: ['4oz', '8oz', '12oz', '16oz'],
  },
  {
    category: 'plastic-bags', name: 'Printed Plastic Bags',
    description: 'Custom-printed carrier bags for retail and takeaway.',
  },
  {
    category: 'signage', name: 'Signage Solutions', image: 'assets/client/portfolio/signage-1.webp',
    description: 'Indoor, outdoor and illuminated signage for stores, events and displays.',
  },
  {
    category: 'paper-pouch', name: 'Printed Paper Pouches', image: 'assets/client/portfolio/paper-pouch-3.webp',
    description: 'Printed paper pouches for food, retail and takeaway packaging.',
  },
].map(product => ({ image: `assets/client/products/${product.category}.webp`, ...product }));

const portfolio = {
  "paper-bags": [
    ["B+F Paper Bags", "paper-bags-1"],
    ["XBEAUTY Shopping Bags", "paper-bags-2"],
    ["Embossed Shopping Bags", "paper-bags-3"],
    ["Golden Tiger Cookies Paper Bag", "paper-bags-4"],
    ["Krispy Fried Chicken Takeaway Bags", "paper-bags-5"],
    ["Branded Shopping Bags", "paper-bags-6"],
  ],
  "boxes": [
    ["Printed Food Cartons", "boxes-1"],
    ["OZZA Pizza Box", "boxes-2"],
    ["Orange Gift Boxes", "boxes-3"],
    ["Kraft Sandwich Cartons", "boxes-4"],
    ["Printed Takeaway Boxes", "boxes-5"],
    ["Printed Pizza Boxes", "boxes-6"],
    ["Printed Carry Boxes", "boxes-7"],
    ["Branded Food Packaging", "boxes-8"],
    ["Purple and Yellow Printed Box", "boxes-9"],
  ],
  "sandwich-paper": [
    ["Red Logo Sandwich Wrap", "sandwich-paper-1"],
    ["Printed Shawarma Wrap", "sandwich-paper-2"],
    ["Orange Print Sandwich Wrap", "sandwich-paper-3"],
    ["Printed Foil Wrap", "sandwich-paper-4"],
  ],
  "offset": [
    ["Printed Placemats", "offset-1"],
    ["Printed Restaurant Menus", "offset-2"],
    ["Tunisian Street Scene Placemat", "offset-3"],
  ],
  "paper-cup": [
    ["Printed Takeaway Cups", "paper-cup-1"],
    ["Branded Paper Food Containers", "paper-cup-2"],
    ["Branded Paper Cups", "paper-cup-3"],
    ["Branded Café Cups", "paper-cup-4"],
    ["Printed Cold Cups", "paper-cup-5"],
  ],
  "plastic-bags": [
    ["Royal Istanbul Printed Bag", "plastic-bags-1"],
    ["Printed Plastic Takeaway Bags", "plastic-bags-2"],
    ["Translucent Printed Takeaway Bag", "plastic-bags-3"],
    ["Ottoman Palace Takeaway Bags", "plastic-bags-4"],
  ],
  "signage": [
    ["Bodyzone Storefront", "signage-1"],
    ["Snapchat Sign at Centara Doha", "signage-2"],
    ["STATION Marquee Sign", "signage-3"],
    ["Dimensional Letter Sign", "signage-4"],
    ["Soft Serve Neon Sign", "signage-5"],
    ["Western Union Promotional Display", "signage-6"],
    ["Illuminated Coffee Shop Lettering", "signage-7"],
    ["Western Union Floor Display", "signage-8"],
  ],
  "paper-pouch": [
    ["Jazeera Salt Sleeves", "paper-pouch-1"],
    ["Marmara and Chick’nCone Bags", "paper-pouch-2"],
    ["Printed Food Pouches", "paper-pouch-3"],
    ["Silver Foil Pouches", "paper-pouch-4"],
  ],
  stickers: [['Custom Stickers & Labels', null]],
};
const featured = [
  ['boxes', 1],
  ['paper-bags', 5],
  ['paper-cup', 2],
  ['signage', 0],
  ['offset', 1],
  ['sandwich-paper', 1],
];
const projects = [...featured, ...categories.slice(1).flatMap(([category]) =>
  portfolio[category].flatMap((_, index) =>
    featured.some(([id, featuredIndex]) => id === category && featuredIndex === index) ? [] : [[category, index]]
  )
)].map(([category, index]) => {
  const [name, asset] = portfolio[category][index];
  return { category, name, image: asset ? `assets/client/portfolio/${asset}.webp` : products.find(product => product.category === category).image };
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const scrollBehavior = () => reducedMotion.matches ? 'instant' : 'smooth';
const escapeHtml = value => value.replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);
const chevron = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg>';
const arrow = '<span aria-hidden="true">↗</span>';

const quoteProduct = document.querySelector('#quote-product');
const quoteForm = document.querySelector('#quote-form');
const quoteOptions = [...new Set([...products.map(product => product.name), ...services.map(service => service.name), 'Other / Custom project'])];
quoteProduct.querySelector('ui-combobox-list').innerHTML = quoteOptions.map(name =>
  `<ui-combobox-item value="${escapeHtml(name)}">${escapeHtml(name)}</ui-combobox-item>`
).join('');

const serviceList = document.querySelector('#service-list');
serviceList.innerHTML = services.map(service => `
  <article class="service-tile" id="service-${service.id}">
    <a href="#quote" data-service="${service.id}" aria-label="Request a quote for ${service.name}">
      <img src="assets/client/services/${service.id}.webp" alt="" width="800" height="800" loading="lazy" decoding="async">
      <h3>${service.name}</h3>
    </a>
  </article>`).join('');
serviceList.addEventListener('click', event => {
  const link = event.target.closest('[data-service]');
  if (link) quoteProduct.value = services.find(service => service.id === link.dataset.service).name;
});

function setupFilters(group, onChange) {
  group.innerHTML = categories.map(([id, name]) =>
    `<button type="button" class="filter" data-category="${id}" aria-pressed="${id === 'all'}">${escapeHtml(name)}</button>`
  ).join('');
  function apply(filter) {
    group.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === filter)));
    onChange(filter);
  }
  group.addEventListener('click', event => {
    const button = event.target.closest('[data-category]');
    if (button?.getAttribute('aria-pressed') === 'false') apply(button.dataset.category);
  });
  return apply;
}

function setupCarousel(track) {
  const previous = track.parentElement.querySelector('[data-carousel-prev]');
  const next = track.parentElement.querySelector('[data-carousel-next]');
  const end = () => Math.max(0, track.scrollWidth - track.clientWidth);

  function updateControls() {
    const limit = end();
    previous.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= limit - 2;
    track.tabIndex = limit > 2 ? 0 : -1;
    track.parentElement.classList.toggle('has-overflow', limit > 2);
  }
  function advance(direction, behavior = scrollBehavior()) {
    const current = track.scrollLeft;
    const first = track.firstElementChild;
    if (!first) return;
    const limit = end();
    const positions = [...track.children].map(card => Math.min(limit, card.offsetLeft - first.offsetLeft));
    const target = direction > 0
      ? positions.find(position => position > current + 2)
      : positions.findLast(position => position < current - 2);
    track.scrollTo({ left: target ?? (direction > 0 ? limit : 0), behavior });
  }

  previous.addEventListener('click', () => advance(-1));
  next.addEventListener('click', () => advance(1));
  track.addEventListener('keydown', event => {
    if (event.target !== track || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home' || event.key === 'End') track.scrollTo({ left: event.key === 'Home' ? 0 : end(), behavior: 'instant' });
    else advance(event.key === 'ArrowRight' ? 1 : -1, 'instant');
  });
  track.addEventListener('scroll', updateControls, { passive: true });
  new ResizeObserver(updateControls).observe(track);
  return updateControls;
}

const productTrack = document.querySelector('#product-track');
const updateProductControls = setupCarousel(productTrack);
function renderProducts(filter) {
  productTrack.innerHTML = products.filter(product => filter === 'all' || product.category === filter).map(product => `
    <article class="product-card">
      <button type="button" data-product="${product.category}" aria-label="Customize ${escapeHtml(product.name)}">
        <div class="product-image"><img src="${product.image}" alt="" width="640" height="550" loading="lazy" decoding="async"><span class="product-open" aria-hidden="true">↗</span></div>
        <div class="product-text">
          <h3>${escapeHtml(product.name)}</h3>
          <p>${product.description}</p>
          ${product.options ? `<div class="product-options">${product.options.map(option => `<span>${option}</span>`).join('')}</div>` : ''}
        </div>
      </button>
    </article>`).join('');
  productTrack.scrollTo({ left: 0, behavior: 'instant' });
  updateProductControls();
}
const filterProducts = setupFilters(document.querySelector('#product-filters'), renderProducts);
filterProducts('all');
document.querySelectorAll('[data-hero-category]').forEach(link => link.addEventListener('click', () => filterProducts(link.dataset.heroCategory)));

const dialog = document.querySelector('#detail-dialog');
const dialogContent = document.querySelector('#dialog-content');
let dialogOpener;
function showDialog(html, opener = document.activeElement) {
  dialogOpener = opener;
  dialogContent.innerHTML = html;
  dialog.showModal();
  document.body.style.overflow = 'hidden';
}
function closeDialog() {
  dialog.close();
  document.body.style.overflow = '';
}
dialog.querySelector('.dialog-close').addEventListener('click', closeDialog);
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) closeDialog();
});
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  document.body.style.overflow = '';
  if (document.activeElement === document.body) dialogOpener?.focus({ preventScroll: true });
});

function openQuote() {
  closeDialog();
  document.querySelector('#quote').scrollIntoView({ behavior: scrollBehavior() });
  quoteForm.elements.name.focus({ preventScroll: true });
}

productTrack.addEventListener('click', event => {
  const button = event.target.closest('[data-product]');
  if (!button) return;
  const product = products.find(item => item.category === button.dataset.product);
  const options = product.options ? `
    <ui-select id="product-option" class="choice-field" name="option" default-value="${product.options[0]}">
      <ui-select-label>Size / finish</ui-select-label>
      <ui-select-trigger><button type="button" class="choice-trigger"><ui-select-value></ui-select-value>${chevron}</button></ui-select-trigger>
      <ui-select-content class="choice-popup" side-offset="5" align-item-with-trigger="false" hidden>
        ${product.options.map(option => `<ui-select-item value="${option}">${option}</ui-select-item>`).join('')}
      </ui-select-content>
    </ui-select>` : '';
  showDialog(`
    <div class="dialog-product">
      <img src="${product.image}" alt="${escapeHtml(product.name)}" width="640" height="550">
      <form class="dialog-copy" id="product-config">
        <h2 id="dialog-title">${escapeHtml(product.name)}</h2>
        <p>${product.description}</p>
        ${options}
        <label for="product-quantity">Quantity<input id="product-quantity" name="quantity" type="number" min="1" max="10000000" value="100" required></label>
        <button type="submit" class="button button-dark">Request a quote ${arrow}</button>
      </form>
    </div>`, button);
  dialogContent.querySelector('#product-config').addEventListener('submit', submit => {
    submit.preventDefault();
    const data = new FormData(submit.currentTarget);
    quoteProduct.value = product.name;
    quoteForm.elements.quantity.value = data.get('quantity');
    if (data.get('option')) {
      const requirements = quoteForm.elements.requirements;
      const detail = `Size / finish: ${data.get('option')}`;
      const existing = requirements.value.trim();
      const combined = existing.replace(/^Size \/ finish: .*\n?/, '');
      requirements.value = [detail, combined].filter(Boolean).join('\n');
    }
    openQuote();
  });
});

let projectFilter = 'all';
let showAllProjects = false;
const projectGrid = document.querySelector('#project-grid');
const moreProjects = document.querySelector('#more-projects');
function renderProjects() {
  const matches = projects.map((project, index) => ({ ...project, index })).filter(project => projectFilter === 'all' || project.category === projectFilter);
  const visible = showAllProjects ? matches : matches.slice(0, 6);
  projectGrid.innerHTML = visible.map(project => `
    <article class="project-card${projectFilter === 'all' && project.index === 0 ? ' featured-project' : ''}">
      <button type="button" data-project="${project.index}" aria-label="View ${escapeHtml(project.name)} project">
        <div class="project-image">
          <img src="${project.image}" alt="" width="640" height="640" loading="lazy" decoding="async">
          <span class="project-category">${escapeHtml(categoryNames.get(project.category))}</span>
          <span class="project-action" aria-hidden="true">↗</span>
          <div class="project-info"><h3>${escapeHtml(project.name)}</h3></div>
        </div>
      </button>
    </article>`).join('');
  moreProjects.hidden = matches.length <= 6;
  moreProjects.setAttribute('aria-expanded', String(showAllProjects));
  moreProjects.innerHTML = showAllProjects ? 'Show selected projects <span aria-hidden="true">↑</span>' : `Explore all projects ${arrow}`;
}
setupFilters(document.querySelector('#project-filters'), filter => {
  projectFilter = filter;
  showAllProjects = false;
  renderProjects();
});
moreProjects.addEventListener('click', () => {
  showAllProjects = !showAllProjects;
  renderProjects();
  if (!showAllProjects) document.querySelector('#projects').scrollIntoView({ behavior: scrollBehavior() });
});
projectGrid.addEventListener('click', event => {
  const button = event.target.closest('[data-project]');
  if (!button) return;
  const project = projects[Number(button.dataset.project)];
  showDialog(`
    <div class="dialog-project">
      <img src="${project.image}" alt="${escapeHtml(project.name)}" width="640" height="640">
      <div class="dialog-copy">
        <h2 id="dialog-title">${escapeHtml(project.name)}</h2>
        <button type="button" class="button button-dark" id="project-enquiry">Create something like this ${arrow}</button>
      </div>
    </div>`, button);
  dialogContent.querySelector('#project-enquiry').addEventListener('click', () => {
    const product = products.find(item => item.category === project.category);
    quoteProduct.value = product.name;
    const requirements = quoteForm.elements.requirements;
    const detail = `I’m interested in a project similar to ${project.name}.`;
    if (!requirements.value.includes(detail)) requirements.value = [requirements.value.trim(), detail].filter(Boolean).join('\n');
    openQuote();
  });
});
renderProjects();

const iconPaths = {
  shield: '<path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6z"/><path d="m8 12 3 3 5-6"/>',
  leaf: '<path d="M20 3c-9-1-16 3-16 10a7 7 0 0 0 7 7c7 0 10-8 9-17Z"/><path d="M3 21 15 9"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  pen: '<path d="m16 3 5 5-12 12-6 1 1-6Z"/><path d="m13 6 5 5"/>',
  print: '<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6z"/><path d="M17 11h1"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.shield}</svg>`;
const benefits = [
  ['pin', 'Qatar-based service', 'A local team serving businesses across Qatar with fast, on-the-ground support.'],
  ['pen', 'Custom solutions', 'Every product is tailored to your brand — sizes, materials and designs made for you.'],
  ['print', 'Professional production', 'Modern printing and production processes for consistent, high-quality output.'],
  ['shield', 'Quality-focused work', 'Careful quality control from design proof to final delivery, on every order.'],
  ['layers', 'Business branding solutions', 'Complete branding under one roof — packaging, signage, print and vehicle branding.'],
  ['heart', 'Customer-focused service', 'Personalized service and direct communication with our team at every step.'],
];
document.querySelector('#benefits').innerHTML = benefits.map(([i, title, description]) => `<article class="benefit">${icon(i)}<div><h3>${title}</h3><p>${description}</p></div></article>`).join('');

const localDate = new Date();
quoteForm.elements.date.min = `${localDate.getFullYear()}-${String(localDate.getMonth() + 1).padStart(2, '0')}-${String(localDate.getDate()).padStart(2, '0')}`;
quoteForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!quoteForm.reportValidity()) return;
  const data = new FormData(quoteForm);
  const fields = [['name', 'Name'], ['company', 'Company'], ['phone', 'Phone'], ['email', 'Email'], ['product', 'Product / service'], ['quantity', 'Quantity'], ['date', 'Required date'], ['requirements', 'Additional requirements']];
  const lines = fields.flatMap(([key, label]) => {
    const value = String(data.get(key) ?? '').trim();
    return value ? [`${label}: ${value}`] : [];
  });
  const message = `Hello Perfect Media! I’d like a quote.\n\n${lines.join('\n')}`;
  showDialog(`
    <div class="quote-review">
      <h2 id="dialog-title">Review your quote request</h2>
      <p>Continue to WhatsApp to send your request to Perfect Media.</p>
      <div class="quote-proof"><pre id="quote-message" tabindex="0" aria-label="Quote details"></pre></div>
      <a id="send-whatsapp" class="button button-dark" target="_blank" rel="noopener noreferrer">Continue to WhatsApp ${arrow}</a>
      <p class="form-note">Attach any design files in your WhatsApp conversation.</p>
    </div>`);
  dialogContent.querySelector('#quote-message').textContent = message;
  dialogContent.querySelector('#send-whatsapp').href = `https://wa.me/97477317416?text=${encodeURIComponent(message)}`;
});

const heroCategory = document.querySelector('#hero-category');
const heroObjects = document.querySelector('#hero-objects');
const heroPause = document.querySelector('#hero-pause');
const heroLinks = [...heroObjects.querySelectorAll('[data-hero-category]')];
const heroVisuals = heroLinks.map(link => link.querySelector('.stage-visual'));
const heroMotion = [
  { element: heroCategory, x: 0, y: -4 },
  { element: heroVisuals[0], x: -12, y: 0 },
  { element: heroVisuals[1], x: 12, y: 0 },
];
const heroCycleMs = 2500;
const heroExitMs = 110;
const heroSlides = [
  ['Paper Bags', 'paper-bags', 'custom paper bags', 'branded paper bags', 'burgundy-bag', 'hero-bag'],
  ['Paper Cups', 'paper-cup', 'branded paper cups', 'printed paper cups', 'hero-cup', 'printed-cup'],
  ['Custom Carton Boxes', 'boxes', 'printed carton boxes', 'kraft carton boxes', 'closed-mailer', 'open-mailer'],
  ['Food Packaging Solutions', 'boxes', 'takeaway food cartons', 'paper takeaway bowls', 'food-carton', 'takeaway-bowl'],
  ['Creative Signage Solutions', 'signage', 'blade signage', 'channel letter signage', 'blade-sign', 'channel-letter'],
].map(([title, category, leftLabel, rightLabel, leftArt, rightArt]) => ({
  title, category, labels: [leftLabel, rightLabel],
  images: [leftArt, rightArt].map(art => {
    const original = art === 'hero-bag' || art === 'hero-cup';
    const image = new Image(original ? 850 : 444, original ? 850 : 444);
    image.alt = '';
    image.decoding = 'async';
    image.dataset.productArt = art;
    image.src = original ? `assets/${art}.webp` : `assets/hero-products/${art}.webp`;
    image.decode().catch(() => {});
    return image;
  }),
}));
let heroIndex = 0;
let heroVisible = false;
let heroPaused = false;
let heroHovered = false;
let heroTimer;
let heroAnimations = [];

function animateHero(entering) {
  return heroMotion.map(({ element, x, y }) => {
    const direction = entering ? -1 : 1;
    const rest = { opacity: 1, transform: 'translate(0, 0)' };
    const shifted = { opacity: 0, transform: `translate(${x * direction}px, ${y * direction}px)` };
    return element.animate(entering ? [shifted, rest] : [rest, shifted], entering
      ? { duration: 270, easing: 'cubic-bezier(.23, 1, .32, 1)' }
      : { duration: heroExitMs, easing: 'cubic-bezier(.42, 0, .58, 1)', fill: 'forwards' });
  });
}

async function advanceHero() {
  const next = (heroIndex + 1) % heroSlides.length;
  const slide = heroSlides[next];
  if (slide.images.every(image => image.complete && image.naturalWidth)) {
    const exit = heroAnimations = animateHero(false);
    const results = await Promise.allSettled(exit.map(animation => animation.finished));
    if (results.some(result => result.status === 'rejected')) return;
    heroIndex = next;
    heroCategory.textContent = slide.title;
    heroLinks.forEach((link, index) => {
      heroVisuals[index].replaceChildren(slide.images[index]);
      link.dataset.heroCategory = slide.category;
      link.setAttribute('aria-label', `Explore ${slide.labels[index]}`);
    });
    exit.forEach(animation => animation.cancel());
    heroAnimations = animateHero(true);
  }
  scheduleHero();
}

function scheduleHero() {
  clearTimeout(heroTimer);
  heroPause.hidden = reducedMotion.matches;
  heroPause.setAttribute('aria-label', heroPaused ? 'Resume product highlights' : 'Pause product highlights');
  heroPause.classList.toggle('is-paused', heroPaused);
  const playing = !heroPaused && !reducedMotion.matches && !document.hidden &&
    heroVisible && !heroHovered && !heroObjects.contains(document.activeElement);
  heroObjects.toggleAttribute('data-playing', playing);
  if (!playing) {
    heroAnimations.forEach(animation => animation.cancel());
    heroAnimations = [];
    return;
  }
  heroTimer = setTimeout(advanceHero, heroCycleMs - heroExitMs);
}
heroPause.addEventListener('click', () => {
  heroPaused = !heroPaused;
  scheduleHero();
});
heroLinks.forEach(link => {
  link.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    heroHovered = true;
    scheduleHero();
  });
  link.addEventListener('pointerleave', () => {
    heroHovered = false;
    scheduleHero();
  });
});
heroObjects.addEventListener('focusin', scheduleHero);
heroObjects.addEventListener('focusout', () => queueMicrotask(scheduleHero));
reducedMotion.addEventListener('change', scheduleHero);
document.addEventListener('visibilitychange', scheduleHero);
new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  scheduleHero();
}).observe(heroCategory);

const menuToggle = document.querySelector('#menu-toggle');
const mobileMenu = document.querySelector('#mobile-menu');
function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  mobileMenu.classList.toggle('open', open);
  mobileMenu.inert = !open;
}
menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
mobileMenu.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') { setMenu(false); menuToggle.focus(); } });
document.addEventListener('click', event => { if (!event.target.closest('#header')) setMenu(false); });
matchMedia('(min-width: 1024px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

const navLinks = [...document.querySelectorAll('.desktop-nav a')];
const navSections = navLinks.map(a => document.querySelector(a.getAttribute('href')));
let scrollTicking = false;
function updateScroll() {
  const scrollTop = window.scrollY;
  document.querySelector('#header').classList.toggle('scrolled', scrollTop > 20);
  document.querySelector('#header').classList.toggle('on-dark', document.querySelector('#home').getBoundingClientRect().bottom > 110);
  let active = navSections[0];
  navSections.forEach(section => { if (section.getBoundingClientRect().top <= 180 && (!active || section.offsetTop > active.offsetTop)) active = section; });
  navLinks.forEach(link => { const current = link.hash === `#${active.id}`; link.classList.toggle('active', current); if (current) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
  scrollTicking = false;
}
window.addEventListener('scroll', () => { if (!scrollTicking) { requestAnimationFrame(updateScroll); scrollTicking = true; } }, { passive: true });
updateScroll();
document.querySelector('#year').textContent = new Date().getFullYear();

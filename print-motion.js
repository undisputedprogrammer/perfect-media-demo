'use strict';

window.printMotion = (() => {
  const enabled = () => !motionPaused && !reducedMotion.matches;
  const ease = 'cubic-bezier(.16,.82,.21,1)';
  const running = new Set();
  function animate(el, frames, options) {
    const animation = el.animate(frames, { easing: ease, ...options });
    running.add(animation);
    animation.finished.then(() => running.delete(animation), () => running.delete(animation));
    return animation;
  }
  window.addEventListener('motionchange', () => {
    if (enabled()) return;
    running.forEach(animation => animation.cancel());
    document.querySelectorAll('.project-mosaic, .ink-print, .number-reels').forEach(overlay => overlay.remove());
    document.querySelectorAll('[data-count].rolling').forEach(count => count.classList.remove('rolling'));
  });

  function onArrival(el, play) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (enabled()) play();
    }, { threshold: .12 });
    observer.observe(el);
  }

  document.querySelectorAll('[data-count]').forEach((count, column) => onArrival(count, () => {
    const digits = [...count.dataset.count];
    const reel = document.createElement('span');
    reel.className = 'number-reels';
    reel.setAttribute('aria-hidden', 'true');
    digits.forEach((digit, index) => {
      const slot = document.createElement('span');
      const strip = document.createElement('span');
      const steps = 10 + Number(digit);
      for (let n = 0; n <= steps; n++) {
        const face = document.createElement('span');
        face.textContent = n % 10;
        strip.append(face);
      }
      slot.append(strip);
      reel.append(slot);
      strip.style.setProperty('--travel', '-' + steps + 'em');
      strip.style.setProperty('--delay', (column * 130 + index * 75) + 'ms');
    });
    count.classList.add('rolling');
    count.append(reel);
    const finish = () => { reel.remove(); count.classList.remove('rolling'); };
    Promise.allSettled(reel.getAnimations({ subtree: true }).map(a => a.finished)).then(finish);
  }));

  function serviceEntrance() {
    const track = document.querySelector('#service-list');
    const width = track.clientWidth;
    const cards = [...track.children].filter(card => card.offsetLeft < track.scrollLeft + width && card.offsetLeft + card.offsetWidth > track.scrollLeft);
    if (cards.length === 1) {
      const stack = document.createElement('div');
      stack.className = 'feed-stack';
      stack.setAttribute('aria-hidden', 'true');
      cards[0].querySelector('a').append(stack);
      const sheets = [...track.querySelectorAll('.service-tile-image img')].slice(0, 3).map((source, index) => {
        const img = source.cloneNode();
        img.loading = 'eager';
        stack.append(img);
        const angle = (index - 1) * 16;
        return animate(img, [
          { transform: 'translate(-110%,60%) rotate(-32deg)', opacity: 0 },
          { transform: 'translateX(' + angle + '%) rotate(' + angle + 'deg)', opacity: 1, offset: .5 },
          { transform: 'translate(105%,-32%) rotate(22deg)', opacity: 0 }
        ], { duration: 900, delay: index * 75, fill: 'both' });
      });
      Promise.allSettled(sheets.map(a => a.finished)).then(() => stack.remove());
      return;
    }
    cards.forEach((card, index) => {
      const center = (width - card.offsetWidth) / 2 - card.offsetLeft + track.scrollLeft;
      const angle = (index - (cards.length - 1) / 2) * 8;
      animate(card.querySelector('a'), [
        { transform: 'translate(' + (center - width * .6) + 'px, 75%) rotate(-26deg) scale(.7)', opacity: 0 },
        { transform: 'translate(' + center * .74 + 'px, -2%) rotate(' + angle + 'deg) scale(.83)', opacity: 1, offset: .52 },
        { transform: 'none', opacity: 1 }
      ], { duration: 1090, delay: index * 85, fill: 'backwards' });
    });
  }
  onArrival(serviceList, serviceEntrance);

  function feedService(direction, target) {
    if (!enabled()) return;
    const current = serviceList.scrollLeft;
    const cards = [...serviceList.children];
    const edge = direction > 0 ? target + serviceList.clientWidth : target;
    const entering = cards.find(card => direction > 0
      ? card.offsetLeft < edge && card.offsetLeft + card.offsetWidth >= edge - 8
      : Math.abs(card.offsetLeft - edge) < 8);
    const exitEdge = direction > 0 ? current : current + serviceList.clientWidth;
    const leaving = cards.find(card => card.offsetLeft <= exitEdge + 5 && card.offsetLeft + card.offsetWidth >= exitEdge - 5);
    if (leaving && leaving !== entering) animate(leaving.querySelector('a'), [
      { transform: 'none' }, { transform: 'translate(' + -direction * 47 + '%,-19%) rotate(' + -direction * 14 + 'deg)', opacity: .25 }
    ], { duration: 350 });
    if (entering) animate(entering.querySelector('a'), [
      { transform: 'translate(' + direction * 55 + '%,24%) rotate(' + direction * 17 + 'deg)', opacity: .45 },
      { transform: 'none', opacity: 1 }
    ], { duration: 680 });
  }

  function setupMarquee() {
    const track = document.querySelector('.marquee-track');
    let lastY = scrollY, lastTime = performance.now(), direction = 1, impulse = 0, frame = 0, visible = false;
    function updateRate() {
      frame = 0;
      if (!enabled() || !visible || document.hidden) return;
      const animation = track.getAnimations()[0];
      if (!animation) return;
      const speed = 1 + impulse * Math.exp(-(performance.now() - lastTime) / 240);
      if (direction < 0 && animation.currentTime < 45000) animation.currentTime += 420000;
      animation.updatePlaybackRate(direction * (speed > 1.04 ? speed : 1));
      if (speed > 1.04) frame = requestAnimationFrame(updateRate);
    }
    function syncVisibility(inView) {
      visible = inView;
      impulse = 0;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      if (visible) updateRate();
    }
    new IntersectionObserver(([entry]) => syncVisibility(entry.isIntersecting)).observe(track.parentElement);
    document.addEventListener('visibilitychange', () => syncVisibility(visible));
    window.addEventListener('scroll', () => {
      const now = performance.now(), delta = scrollY - lastY;
      if (delta && visible && enabled()) {
        direction = Math.sign(delta);
        impulse = Math.min(8, 3 * Math.abs(delta) / Math.max(10, now - lastTime));
        if (!frame) frame = requestAnimationFrame(updateRate);
      }
      lastTime = now; lastY = scrollY;
    }, { passive: true });
  }
  setupMarquee();

  async function assemblePhoto(frame) {
    const img = frame.querySelector('img');
    try { await img.decode(); } catch { return; }
    if (!enabled() || !frame.isConnected) return;
    const width = frame.clientWidth, height = frame.clientHeight;
    if (!width || !height) return;
    const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
    const imageWidth = img.naturalWidth * scale, imageHeight = img.naturalHeight * scale;
    const mosaic = document.createElement('div');
    mosaic.className = 'project-mosaic';
    mosaic.setAttribute('aria-hidden', 'true');
    mosaic.style.setProperty('--tile-image', 'url("' + img.src + '")');
    mosaic.style.setProperty('--image-size', imageWidth + 'px ' + imageHeight + 'px');
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 8; x++) {
        const tile = document.createElement('i');
        const left = x * width / 8, top = y * height / 5;
        tile.style.backgroundPosition = ((width - imageWidth) / 2 - left) + 'px ' + ((height - imageHeight) / 2 - top) + 'px';
        tile.style.setProperty('--from-x', ((x - 3.5) * 39) + '%');
        tile.style.setProperty('--from-y', ((y - 2) * 72) + '%');
        tile.style.setProperty('--delay', (x * 44 + y * 33) + 'ms');
        mosaic.append(tile);
      }
    }
    frame.insertBefore(mosaic, img.nextSibling);
    const finished = () => mosaic.remove();
    mosaic.lastElementChild.addEventListener('animationend', finished, { once: true });
    mosaic.lastElementChild.addEventListener('animationcancel', finished, { once: true });
  }

  const projectObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      projectObserver.unobserve(entry.target);
      if (enabled()) assemblePhoto(entry.target);
    }
  }, { threshold: .12 });

  function assembleProjects(grid) {
    projectObserver.disconnect();
    if (enabled()) grid.querySelectorAll('.project-image').forEach(frame => projectObserver.observe(frame));
  }

  function setupInkRegistration() {
    const proof = document.querySelector('.studio-photos');
    const values = document.querySelector('.studio-values');
    const sources = new Map([...proof.querySelectorAll('[data-proof]')].map(img =>
      [img.dataset.proof, img.getAttribute('src').replace('assets/', 'assets/ink-plates/')]));
    const loaded = new Map();
    function load(key) {
      if (!loaded.has(key)) {
        const img = new Image();
        img.src = sources.get(key);
        loaded.set(key, img.decode().then(() => img.src).catch(() => { loaded.delete(key); return null; }));
      }
      return loaded.get(key);
    }
    let current = 'mission', sequence = 0;
    async function register(previous, next) {
      const id = ++sequence;
      proof.querySelector('.ink-print')?.remove();
      if (!enabled()) return;
      const [oldImage, newImage] = await Promise.all([previous && load(previous), load(next)]);
      if (id !== sequence || !newImage || !enabled()) return;
      const scene = document.createElement('div');
      scene.className = 'ink-print';
      scene.setAttribute('aria-hidden', 'true');
      for (const [phase, src] of [['out', oldImage], ['in', newImage]]) {
        if (!src) continue;
        const group = document.createElement('div');
        group.className = 'ink-group ink-' + phase;
        group.style.setProperty('--plate-image', 'url("' + src + '")');
        for (let i = 0; i < 4; i++) group.append(document.createElement('i'));
        scene.append(group);
      }
      proof.append(scene);
      Promise.allSettled(scene.getAnimations({ subtree: true }).map(a => a.finished)).then(() => scene.remove());
    }
    onArrival(proof, () => register(null, current));
    values.addEventListener('toggle', () => {
      const next = values.querySelector('[open]')?.dataset.value || 'mission';
      if (next === current) return;
      register(current, next);
      current = next;
    }, true);
  }
  setupInkRegistration();

  function setupProcess() {
    const grid = document.querySelector('.process-grid');
    const cards = [...grid.querySelectorAll('article')];
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('die-cut-line');
    path.setAttribute('pathLength', '1');
    svg.append(path); grid.prepend(svg);
    const measure = () => {
      const mobile = getComputedStyle(grid).gridTemplateColumns.split(' ').length === 1;
      const points = cards.map(card => [card.offsetLeft + (mobile ? 0 : 27), card.offsetTop + (mobile ? 32 : 0)]);
      let line = 'M' + points[0].join(' ');
      points.slice(1).forEach(([x,y], index) => {
        const lastY = points[index][1];
        if (!mobile && y !== lastY) {
          const bridge = y - 8;
          line += ' H' + (grid.clientWidth - 2) + ' V' + bridge + ' H2 V' + y;
        }
        line += ' L' + x + ' ' + y;
      });
      path.setAttribute('d', line);
    };
    new ResizeObserver(measure).observe(grid);
    cards.forEach((card, index) => card.style.setProperty('--step-delay', (index * 270) + 'ms'));
    onArrival(grid, () => grid.classList.add('cutting'));
  }
  setupProcess();

  const contact = document.querySelector('.contact-top');
  let index = 0;
  contact.querySelectorAll('h2 .reveal-word').forEach(word => {
    const chars = [...word.textContent].map(letter => {
      const span = document.createElement('span');
      span.className = 'flip-letter';
      span.textContent = letter;
      span.style.setProperty('--delay', (index++ * 27) + 'ms');
      return span;
    });
    word.replaceChildren(...chars);
  });
  const contactLink = contact.querySelector('.contact-circle');
  function ripple(x, y) {
    if (!enabled()) return;
    const spot = document.createElement('i');
    spot.className = 'ink-ripple';
    spot.setAttribute('aria-hidden', 'true');
    spot.style.left = x + 'px'; spot.style.top = y + 'px';
    contactLink.append(spot);
    animate(spot, [{ transform: 'translate(-50%,-50%) scale(0)', opacity: .8 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 650 }).finished.then(() => spot.remove(), () => spot.remove());
  }
  contactLink.addEventListener('pointerdown', e => {
    const rect = contactLink.getBoundingClientRect();
    ripple(e.clientX - rect.left, e.clientY - rect.top);
  });
  contactLink.addEventListener('click', e => { if (!e.detail) ripple(contactLink.clientWidth / 2, contactLink.clientHeight / 2); });

  function mountCarton(content) {
    const photo = content.querySelector('.dialog-product > img');
    const demo = document.createElement('div');
    demo.className = 'carton-demo';
    demo.innerHTML = '<div class="carton-stage" aria-hidden="true"><div class="carton-floor"><i class="carton-side left"></i><i class="carton-side right"></i><i class="carton-side front"></i><i class="carton-side back"><i class="carton-lid"></i></i></div></div><label class="fold-control">Fold the carton<input type="range" min="0" max="100" value="100" aria-label="Carton fold"></label>';
    photo.replaceWith(demo);
    demo.prepend(photo);
    const slider = demo.querySelector('input'), stage = demo.querySelector('.carton-stage');
    function setFold(value) {
      slider.value = Math.round(value);
      demo.style.setProperty('--fold', value * .9 + 'deg');
      slider.setAttribute('aria-valuetext', value === 100 ? 'Folded' : value === 0 ? 'Flat' : Math.round(value) + '% folded');
    }
    let frame;
    if (enabled()) {
      const start = performance.now();
      function tick(now) {
        if (!dialog.open || !demo.isConnected) return;
        const t = enabled() ? Math.min(1, (now - start) / 1200) : 1;
        setFold(100 * t * t * (3 - 2 * t));
        if (t < 1) frame = requestAnimationFrame(tick);
      }
      setFold(0); frame = requestAnimationFrame(tick);
    } else setFold(100);
    slider.addEventListener('input', () => { cancelAnimationFrame(frame); setFold(Number(slider.value)); });
    let startX, startFold;
    stage.addEventListener('pointerdown', e => {
      cancelAnimationFrame(frame);
      stage.setPointerCapture(e.pointerId);
      startX = e.clientX; startFold = Number(slider.value);
    });
    stage.addEventListener('pointermove', e => {
      if (stage.hasPointerCapture(e.pointerId)) setFold(Math.max(0, Math.min(100, startFold + (e.clientX - startX) * 170 / stage.clientWidth)));
    });
  }

  function mountInspection(content, loupe) {
    const img = content.querySelector('.dialog-project > img');
    const frame = document.createElement('div');
    frame.className = 'inspection-frame ' + (loupe ? 'with-loupe' : 'with-foil');
    img.classList.add('inspection-photo');
    img.replaceWith(frame); frame.append(img);
    const effect = document.createElement('i');
    effect.className = 'inspection-effect'; effect.setAttribute('aria-hidden', 'true');
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'inspect-toggle';
    button.textContent = loupe ? 'Magnify print' : 'Inspect foil';
    button.setAttribute('aria-pressed', 'false');
    frame.append(effect, button);
    if (loupe) effect.style.backgroundImage = 'url("' + img.src + '")';
    let x = .5, y = .5, pinned = false;
    function position(px, py) {
      x = Math.max(0, Math.min(1, px)); y = Math.max(0, Math.min(1, py));
      frame.style.setProperty('--x', x * 100 + '%'); frame.style.setProperty('--y', y * 100 + '%');
      if (!loupe || !img.naturalWidth) return;
      const w = frame.clientWidth, h = frame.clientHeight;
      const scale = Math.max(w/img.naturalWidth, h/img.naturalHeight);
      const sw = img.naturalWidth * scale, sh = img.naturalHeight * scale;
      const radius = effect.offsetWidth / 2, zoom = 2.35;
      effect.style.backgroundSize = sw * zoom + 'px ' + sh * zoom + 'px';
      effect.style.backgroundPosition = (radius - ((sw - w)/2 + x*w)*zoom) + 'px ' + (radius - ((sh - h)/2 + y*h)*zoom) + 'px';
    }
    function toggle(active) {
      pinned = active;
      frame.classList.toggle('inspecting', active);
      button.setAttribute('aria-pressed', String(active)); position(x,y);
    }
    const move = e => {
      const r = img.getBoundingClientRect();
      position((e.clientX - r.left)/r.width, (e.clientY-r.top)/r.height);
    };
    button.addEventListener('click', () => toggle(!pinned));
    button.addEventListener('keydown', e => {
      const delta = {ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}[e.key];
      if (!delta) return;
      e.preventDefault(); toggle(true); position(x+delta[0],y+delta[1]);
    });
    img.addEventListener('load', () => position(x,y), { once:true });
    img.draggable = false;
    img.addEventListener('pointerdown', e => { img.setPointerCapture(e.pointerId); frame.classList.add('inspecting'); move(e); });
    img.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' && !img.hasPointerCapture(e.pointerId)) return;
      frame.classList.add('inspecting'); move(e);
    });
    const reset = () => frame.classList.toggle('inspecting', pinned);
    img.addEventListener('pointerleave', reset);
    img.addEventListener('lostpointercapture', reset);
  }
  return { feedService, assembleProjects, mountCarton, mountInspection };
})();

(() => {
  const grounds = new Map();
  const visible = new Set();
  let frame = 0;
  const active = () => !reducedMotion.matches && !motionPaused && !document.hidden;
  const clamp = v => Math.max(-1, Math.min(1, v));

  function draw() {
    frame = 0;
    if (!active()) return;
    const changes = [];
    for (const section of visible) {
      const state = grounds.get(section);
      const rect = section.getBoundingClientRect();
      const scroll = clamp((innerHeight - rect.top * 2 - rect.height) / (innerHeight + rect.height));
      const x = state.point ? clamp((state.point.x - rect.left) / rect.width * 2 - 1) : 0;
      const y = state.point ? clamp((state.point.y - rect.top) / rect.height * 2 - 1) : 0;
      changes.push({ state, scroll, x, y });
    }
    for (const { state, scroll, x, y } of changes) {
      const style = state.art.style;
      style.setProperty('--travel-x', (x * 34 + scroll * 23).toFixed(2) + 'px');
      style.setProperty('--travel-y', (y * 20 + scroll * 37).toFixed(2) + 'px');
      style.setProperty('--turn', (x * 3.8 + scroll * 2.5).toFixed(2) + 'deg');
      if (state.art.classList.contains('measurement-grid')) {
        style.setProperty('--press-x', (50 + (state.point ? x : scroll) * 44) + '%');
        style.setProperty('--press-y', (50 + (state.point ? y : -scroll) * 44) + '%');
      }
    }
  }
  function queue() {
    if (active() && visible.size && !frame) frame = requestAnimationFrame(draw);
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else {
        visible.delete(entry.target);
        grounds.get(entry.target).point = null;
      }
    }
    queue();
  });
  for (const [selector, treatment] of [
    ['.stats-strip','calibration'], ['#services','screen'], ['#products','cutting'],
    ['#projects','film'], ['#about','sheets'], ['#quote','copy'], ['.site-footer','spool'],
    ['#process','.carton-dieline'], ['.why-section','.measurement-grid']
  ]) {
    const section = document.querySelector(selector);
    if (!section) continue;
    let art;
    if (treatment.startsWith('.')) {
      art = section.querySelector(treatment);
      if (!art) continue;
      art.classList.add('press-interactive');
    } else {
      art = document.createElement('div');
      art.className = 'press-ground press-ground--' + treatment;
      art.setAttribute('aria-hidden', 'true');
      section.classList.add('has-press-ground');
      section.prepend(art);
    }
    const state = { art, point: null };
    grounds.set(section, state);
    observer.observe(section);
    function point(x,y) { if (active()) { state.point = { x,y }; queue(); } }
    function release() { state.point = null; queue(); }
    const follow = event => point(event.clientX,event.clientY);
    section.addEventListener('pointermove', follow, { passive:true });
    section.addEventListener('pointerdown', follow, { passive:true });
    section.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') release(); });
    section.addEventListener('pointercancel', release);
    section.addEventListener('focusin', event => {
      if (!event.target.matches(':focus-visible')) return;
      const rect = event.target.getBoundingClientRect();
      point(rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
    section.addEventListener('focusout', release);
  }
  window.addEventListener('scroll', queue, { passive:true });
  window.addEventListener('resize', queue);
  document.addEventListener('visibilitychange', queue);
  window.addEventListener('motionchange', () => {
    for (const state of grounds.values()) {
      state.point = null;
      for (const key of ['--travel-x','--travel-y','--turn','--press-x','--press-y']) state.art.style.removeProperty(key);
    }
    queue();
  });
})();

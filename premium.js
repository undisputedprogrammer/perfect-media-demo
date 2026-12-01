'use strict';

(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const paused = () => reduced.matches || root.classList.contains('motion-paused');

  // Preserve the actual heading text and accessible name while staggering words.
  document.querySelectorAll('.reveal h2, h2.reveal').forEach(heading => {
    let index = 0;
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const label = heading.innerText.replace(/\s+/g, ' ').trim();
    heading.setAttribute('aria-label', label);
    nodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(word => {
        if (!word.trim()) fragment.append(document.createTextNode(word));
        else {
          const span = document.createElement('span');
          span.className = 'reveal-word';
          span.setAttribute('aria-hidden', 'true');
          span.style.setProperty('--word-index', String(index++));
          span.textContent = word;
          fragment.append(span);
        }
      });
      node.replaceWith(fragment);
    });
  });
  document.querySelectorAll('.process-grid, .benefits-grid').forEach(grid => {
    [...grid.children].forEach((el, index) => el.style.setProperty('--reveal-delay', `${(index % 3) * 90}ms`));
  });

  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const cursor = document.querySelector('#custom-cursor');
  const label = cursor.querySelector('.cursor-label');
  const trail = [...document.querySelectorAll('.cursor-trail')];
  const points = trail.map(() => ({ x: 0, y: 0 }));
  const position = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  let cursorVisible = false;
  let frame = 0;
  let lastMove = 0;
  const interactive = 'a,button,summary,[role="button"]';
  const canAnimate = () => finePointer.matches && !paused() && !document.hidden;
  const impressionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      if (!paused()) entry.target.classList.add('print-impression');
      impressionObserver.unobserve(entry.target);
    });
  }, { threshold: .08 });
  document.querySelectorAll('.process-section, .contact-section').forEach(section => impressionObserver.observe(section));

  const grid = document.querySelector('.measurement-grid');
  const gridSection = grid.parentElement;
  gridSection.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !canAnimate()) return;
    const bounds = grid.getBoundingClientRect();
    grid.style.setProperty('--grid-x', `${event.clientX - bounds.left}px`);
    grid.style.setProperty('--grid-y', `${event.clientY - bounds.top}px`);
    grid.classList.add('tracking');
  }, { passive: true });
  function clearGrid() { grid.classList.remove('tracking'); }
  gridSection.addEventListener('pointerleave', clearGrid);
  gridSection.addEventListener('pointercancel', clearGrid);
  finePointer.addEventListener('change', clearGrid);

  function hideCursor() {
    root.classList.remove('cursor-active');
    cursorVisible = false;
    cancelAnimationFrame(frame);
    frame = 0;
    document.querySelectorAll('[data-magnetized]').forEach(el => { el.style.translate = ''; delete el.dataset.magnetized; });
  }
  function frameCursor(now) {
    frame = 0;
    if (!cursorVisible || !canAnimate()) { hideCursor(); return; }
    position.x += (target.x - position.x) * .3;
    position.y += (target.y - position.y) * .3;
    cursor.style.transform = `translate3d(${position.x}px,${position.y}px,0)`;
    let previous = position;
    let unsettled = Math.abs(target.x - position.x) + Math.abs(target.y - position.y);
    points.forEach((point, index) => {
      point.x += (previous.x - point.x) * .23;
      point.y += (previous.y - point.y) * .23;
      trail[index].style.transform = `translate3d(${point.x}px,${point.y}px,0) scale(${1 - index * .22})`;
      trail[index].classList.toggle('trail-idle', now - lastMove > 140);
      unsettled += Math.abs(previous.x - point.x) + Math.abs(previous.y - point.y);
      previous = point;
    });
    if (unsettled > .15 || now - lastMove < 450) frame = requestAnimationFrame(frameCursor);
  }
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !canAnimate() || event.target.closest?.('dialog')) { hideCursor(); return; }
    target.x = event.clientX;
    target.y = event.clientY;
    lastMove = performance.now();
    if (!cursorVisible) {
      position.x = target.x; position.y = target.y;
      points.forEach(point => { point.x = target.x; point.y = target.y; });
      cursorVisible = true;
      root.classList.add('cursor-active');
    }
    if (!frame) frame = requestAnimationFrame(frameCursor);
  }, { passive: true });
  document.addEventListener('pointerover', event => {
    if (!canAnimate()) return;
    const el = event.target instanceof Element ? event.target : null;
    if (el?.closest('dialog')) { hideCursor(); return; }
    const control = el?.closest(interactive);
    let text = el?.closest('[data-cursor]')?.dataset.cursor || '';
    if (!text && el?.closest('[data-product]')) text = 'CREATE';
    if (!text && el?.closest('[data-project]')) text = 'VIEW';
    cursor.classList.toggle('is-link', Boolean(control));
    cursor.classList.toggle('has-label', Boolean(text));
    cursor.classList.toggle('on-input', Boolean(el?.closest('input, textarea, select')));
    label.textContent = text;
  });
  document.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  document.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.addEventListener('pointercancel', () => { cursor.classList.remove('is-down'); hideCursor(); });
  document.documentElement.addEventListener('pointerleave', hideCursor);
  document.addEventListener('keydown', event => { if (event.key === 'Tab') hideCursor(); });
  window.addEventListener('blur', hideCursor);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hideCursor(); });
  finePointer.addEventListener('change', hideCursor);

  document.querySelectorAll('.hero-actions .button, .header-cta, .contact-circle').forEach(button => {
    button.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !canAnimate()) return;
      const box = button.getBoundingClientRect();
      const x = (event.clientX - box.left - box.width / 2) * .12;
      const y = (event.clientY - box.top - box.height / 2) * .16;
      button.style.translate = `${x}px ${y}px`;
      button.dataset.magnetized = '';
    });
    button.addEventListener('pointerleave', () => { button.style.translate = ''; delete button.dataset.magnetized; });
  });
  function onMotionChange() {
    if (!paused()) return;
    clearGrid();
    document.querySelectorAll('.print-impression').forEach(section => section.classList.remove('print-impression'));
    hideCursor();
  }
  reduced.addEventListener('change', onMotionChange);
  window.addEventListener('motionchange', onMotionChange);
})();

(() => {
  const stage = document.querySelector('#hero-art');
  const canvas = stage.querySelector('.engraved-ribbon');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: .5, y: .5, strength: 0 };
  const pulse = { x: .5, start: -Infinity };
  let targetStrength = 0;
  let width = 0;
  let height = 0;
  let inks = [];
  let visible = false;
  let frame = 0;
  let lastPaint = 0;
  let phase = 0;

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const compact = width < 768;
    const lineCount = compact ? 34 : 58;
    const segments = compact ? 62 : 104;
    const drift = Math.sin(phase * .32);
    const pulseAge = phase - pulse.start;
    const columns = [];
    for (let i = 0; i <= segments; i++) {
      const x = i / segments;
      const distance = (x - pointer.x) / (compact ? .21 : .17);
      const influence = pointer.strength * Math.exp(-distance * distance);
      const wave = pulseAge < 1.3
        ? (1 - pulseAge / 1.3) * Math.exp(-(((Math.abs(x - pulse.x) - pulseAge * .55) / .08) ** 2))
        : 0;
      const centre = (compact ? .53 : .59) + .105 * Math.sin(x * 6.5 - .6 + drift * .48)
        + .052 * Math.sin(x * 10.5 + phase * .25) - .085 * x;
      const twist = x * 6.9 - .95 + .65 * Math.sin(phase * .48) + influence * .95 + wave * .85;
      columns.push({
        x: x * width,
        y: (centre + (pointer.y - centre) * influence * .56 - wave * .045) * height,
        spread: Math.sin(twist) * height * (compact ? .105 : .18),
        curl: Math.cos(twist) * height * (compact ? .10 : .16)
      });
    }
    // Each stroke follows the same sheet. Its curved cross-section folds the lines into a ribbon.
    for (let i = 0; i < lineCount; i++) {
      const strand = i / (lineCount - 1) * 2 - 1;
      const curve = 1 - strand * strand;
      ctx.strokeStyle = inks[i % inks.length];
      ctx.lineWidth = i === 0 || i === lineCount - 1 ? 1.4 : compact ? .72 : .94;
      ctx.beginPath();
      for (let j = 0; j <= segments; j++) {
        const col = columns[j];
        const y = col.y + col.spread * strand + col.curl * curve;
        if (j === 0) ctx.moveTo(col.x, y);
        else ctx.lineTo(col.x, y);
      }
      ctx.stroke();
    }
  }

  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    inks = [
      ['#902838', '#f5525c', '#833043', '#917c84', '#db8990', '#7b283b'],
      ['#48242d', '#b92d40', '#693645', '#63565e', '#af626d', '#582735'],
      ['#78434a', '#e87d78', '#98525c', '#b3a5ac', '#e5afad', '#914855']
    ].map(colors => {
      const ink = ctx.createLinearGradient(0, 0, width, 0);
      colors.forEach((color, index) => ink.addColorStop(index / (colors.length - 1), color));
      return ink;
    });
    draw();
    canvas.parentElement.classList.add('has-ribbon');
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - lastPaint < 32) return;
    const elapsed = lastPaint ? Math.min(now - lastPaint, 80) / 1000 : 0;
    lastPaint = now;
    phase += elapsed;
    pointer.strength += (targetStrength - pointer.strength) * (1 - Math.exp(-elapsed * 9));
    draw();
  }
  function updatePlayback() {
    if (visible && !document.hidden && !reduced.matches && !document.documentElement.classList.contains('motion-paused')) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frame);
      frame = lastPaint = 0;
      targetStrength = pointer.strength = 0;
      pulse.start = -Infinity;
    }
  }
  function follow(event) {
    if (!frame) return;
    const rect = stage.getBoundingClientRect();
    pointer.x = (event.clientX - rect.left) / rect.width;
    pointer.y = (event.clientY - rect.top) / rect.height;
    targetStrength = 1;
  }
  stage.addEventListener('pointermove', follow, { passive: true });
  stage.addEventListener('pointerdown', event => {
    if (!frame || !event.isPrimary || event.button !== 0) return;
    follow(event);
    pulse.x = pointer.x;
    pulse.start = phase;
  }, { passive: true });
  stage.addEventListener('pointerleave', () => { targetStrength = 0; });
  stage.addEventListener('pointercancel', () => { targetStrength = 0; });
  stage.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') targetStrength = 0; });
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; updatePlayback(); }).observe(stage);
  reduced.addEventListener('change', updatePlayback);
  window.addEventListener('motionchange', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
})();

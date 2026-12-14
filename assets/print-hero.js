(() => {
  'use strict';

  const hero = document.querySelector('.print-hero');
  const gsap = window.gsap;
  const preparing = 'data-hero-preparing';
  if (!hero || !gsap) {
    document.documentElement.removeAttribute(preparing);
    return;
  }
  if (document.documentElement.hasAttribute(preparing)) {
    document.documentElement.setAttribute(preparing, 'assets');
  }

  const hasPaths = Boolean(window.MotionPathPlugin && window.CustomEase);
  if (hasPaths) gsap.registerPlugin(window.MotionPathPlugin, window.CustomEase);
  const wheelEase = hasPaths ? window.CustomEase.create('productWheel', '.7,0,.15,1') : 'none';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(pointer: fine)');
  const narrow = matchMedia('(width < 768px) and (orientation: portrait)');
  const select = gsap.utils.selector(hero);
  const [pause] = select('.print-hero-pause');
  const [label] = select('.print-hero-label');
  const [labelSurface] = select('.print-hero-label-surface');
  const names = select('.print-hero-name');
  const cadence = 2;

  function showTitle(index) {
    hero.dataset.product = String(index);
    names.forEach((name, i) => name.toggleAttribute('data-current', i === index));
  }

  function showPause(paused, controls) {
    pause.hidden = false;
    pause.toggleAttribute('data-paused', paused);
    pause.setAttribute('aria-label', paused ? 'Resume product highlights' : 'Pause product highlights');
    pause.setAttribute('aria-controls', `print-hero-name ${controls}`);
  }

  function preload(images) {
    const decoded = images.map(image => {
      image.decoding = 'sync';
      return image.decode();
    });
    return Promise.allSettled([...decoded, document.fonts.ready]);
  }

  function mountWheel() {
    const [productGroup] = select('.print-hero-products');
    const slotNames = 'ABCDE';
    const featureSlot = 2;
    const stepSeconds = .8;
    const stepTime = seconds => seconds * stepSeconds / 1.2;
    const midpoint = stepSeconds / 2;
    const openingText = select('.print-hero-title span, .print-hero-label, .print-hero-description, .print-hero-link, .print-hero-pause');
    const products = select('.print-hero-product').map(element => ({
      element,
      index: Number(element.dataset.product),
      right: element.dataset.side === 'right',
      slot: slotNames.indexOf(element.dataset.slot),
      float: element.querySelector('.print-hero-float'),
      images: [...element.querySelectorAll('img')],
      picture: 0,
    }));
    const wheels = [products.filter(product => !product.right), products.filter(product => product.right)];
    const motionOK = () => hasPaths && !reduced.matches;
    let geometry;
    let visible = false;
    let paused = false;
    let ready = false;
    let manual = false;
    let active = 0;
    let requested;
    let opening;
    let step;
    let floating;
    let resizeFrame;

    function measure() {
      const mobile = narrow.matches;
      const heroRect = hero.getBoundingClientRect();
      const { width, height, left, top } = productGroup.getBoundingClientRect();
      const base = products[0].element.offsetWidth;
      const navBottom = parseFloat(getComputedStyle(hero).getPropertyValue('--floating-nav-bottom'));
      const desktopSlots = [[.23, .84, .09], [.09, .85, .06], [.16, .53, .18], [.08, .25, .055], [.24, .20, .07]];
      const rawSlots = mobile ? Array.from(slotNames, slot => {
        const { element } = products.find(product => !product.right && product.element.dataset.slot === slot);
        const style = getComputedStyle(element);
        return ['--wheel-x', '--wheel-y', '--wheel-scale'].map((prop, index) =>
          parseFloat(style.getPropertyValue(prop)) / (index < 2 ? 100 : 1));
      }) : desktopSlots;
      const unit = mobile
        ? Math.min(width, ...rawSlots.map(([, y, size]) => Math.max(0, (Math.min(y, 1 - y) * height - 3) * 2 / size)))
        : Math.min(width, height * 2.05) * Math.min(1, height / 800);
      const points = rawSlots.map(([x, y, size]) => {
        const diameter = size * unit;
        return { x: x * width, y: mobile ? y * height : Math.max(y * height, navBottom + diameter / 2 + 9), scale: diameter / base };
      });
      const slots = [points, points.map(point => ({ ...point, x: width - point.x }))];
      const labelStyle = getComputedStyle(label);
      const padding = parseFloat(labelStyle.paddingLeft) + parseFloat(labelStyle.paddingRight);
      const labelWidths = names.map(name => Math.min(label.clientWidth, name.offsetWidth + padding));
      const labelFrame = label.clientWidth;
      if (mobile) hero.style.removeProperty('--wheel-feature-y');
      else hero.style.setProperty('--wheel-feature-y', `${slots[0][featureSlot].y}px`);

      function pathsFor(side) {
        const [a, b, c, d, e] = slots[side];
        const direction = side ? -1 : 1;
        const x = fraction => (side ? 1 - fraction : fraction) * width;
        const pair = point => `${point.x},${point.y}`;
        if (mobile) {
          return [
            `M${pair(a)} C${x(.28)},${a.y + .03 * height} ${x(.18)},${b.y + .04 * height} ${pair(b)}`,
            `M${pair(b)} C${x(.12)},${b.y - .09 * height} ${x(.21)},${c.y + .10 * height} ${pair(c)}`,
            `M${pair(c)} C${x(.20)},${c.y + .025 * height} ${x(.115)},${d.y + .29 * height} ${pair(d)}`,
            `M${pair(d)} C${x(.28)},${d.y - .025 * height} ${x(.34)},${d.y + .01 * height} ${pair(e)}`,
          ];
        }
        return [
          `M${pair(a)} C${a.x - direction * width * .05},${a.y + .037 * height} ${b.x + direction * width * .045},${b.y + .035 * height} ${pair(b)}`,
          `M${pair(b)} C${x(.077)},${b.y - (b.y - c.y) * .34} ${x(.115)},${c.y + (b.y - c.y) * .35} ${pair(c)}`,
          `M${pair(c)} C${x(.12)},${c.y - .06 * height} ${x(.078)},${d.y + .11 * height} ${pair(d)}`,
          `M${pair(d)} C${x(.125)},${d.y - .024 * height} ${x(.18)},${e.y - .021 * height} ${pair(e)}`,
        ];
      }

      geometry = {
        width, height, left, documentTop: top + scrollY, labelWidths, labelFrame, slots, paths: [pathsFor(0), pathsFor(1)],
        mobile, centerX: heroRect.left + heroRect.width / 2, centerY: heroRect.top + heroRect.height / 2,
        openingX: heroRect.left + heroRect.width / 2 - left, openingY: heroRect.top + heroRect.height / 2 - top,
      };
    }

    function position(product, slot = product.slot) {
      return geometry.slots[Number(product.right)][slot];
    }

    function titleWidth(index) {
      return geometry.labelWidths[index] / geometry.labelFrame;
    }

    function showName(index) {
      showTitle(index);
      products.forEach(product => product.element.setAttribute('aria-pressed', String(product.index === index)));
    }

    function showReserve(product) {
      if (product.images.length < 2) return;
      product.images[product.picture].hidden = true;
      product.picture = 1 - product.picture;
      const image = product.images[product.picture];
      image.hidden = false;
      product.float.style.setProperty('--foot', `${image.dataset.foot}%`);
      product.element.setAttribute('aria-label', `Show ${names[product.index].textContent}, ${image.dataset.description}`);
    }

    function place() {
      products.forEach(product => {
        gsap.set(product.element, { ...position(product), xPercent: -50, yPercent: -50, autoAlpha: 1 });
        product.element.dataset.slot = slotNames[product.slot];
      });
      gsap.set(names, { yPercent: 0, autoAlpha: 0 });
      gsap.set(names[active], { autoAlpha: 1 });
      gsap.set(labelSurface, { scaleX: titleWidth(active) });
      showName(active);
    }

    const clock = gsap.delayedCall(cadence, () => rotate()).pause();
    const onscreen = () => visible && !document.hidden;
    function sync() {
      const playing = onscreen() && !paused;
      const ambient = playing && ready && motionOK();
      hero.toggleAttribute('data-running', ambient);
      clock.paused(!playing || !ready);
      opening?.paused(!playing);
      step?.paused(!onscreen() || (paused && !manual));
      floating?.paused(!ambient);
      if (!ambient) stopParallax();
    }

    function restartClock() {
      clock.restart(true);
      sync();
    }

    function processRequest() {
      if (!ready || step || !onscreen() || (paused && !manual)) return;
      if (requested !== undefined && requested !== active) {
        rotate();
      } else {
        requested = undefined;
        manual = false;
        sync();
      }
    }

    function land(next) {
      active = next;
      products.forEach(product => { product.slot = (product.slot + 1) % slotNames.length; });
      step.kill();
      step = null;
      place();
      processRequest();
    }

    function rotate() {
      if (!ready || step || !onscreen()) return;
      const next = (active + 1) % names.length;
      const timeline = gsap.timeline({ id: 'product-wheel-step', paused: true, onComplete: () => land(next) });
      step = timeline;

      if (!motionOK()) {
        timeline.to(productGroup, { opacity: 0, duration: midpoint }, 0)
          .to(names[active], { autoAlpha: 0, duration: midpoint }, 0)
          .call(() => {
            products.forEach(product => {
              if (product.slot === 4) showReserve(product);
              gsap.set(product.element, position(product, (product.slot + 1) % slotNames.length));
            });
            gsap.set(labelSurface, { scaleX: titleWidth(next) });
            showName(next);
          }, [], midpoint)
          .to(productGroup, { opacity: 1, duration: midpoint }, midpoint)
          .to(names[next], { autoAlpha: 1, duration: midpoint }, midpoint);
      } else {
        wheels.forEach((wheel, side) => wheel.forEach(product => {
          const slot = product.slot;
          const destination = position(product, (slot + 1) % slotNames.length);
          if (slot === 4) {
            timeline.to(product.element, { autoAlpha: 0, duration: stepTime(.27), ease: 'power2.in' }, 0)
              .call(showReserve, [product], stepTime(.3))
              .set(product.element, destination, stepTime(.86))
              .to(product.element, { autoAlpha: 1, duration: stepTime(.28), ease: 'power2.out' }, stepTime(.92));
            return;
          }
          timeline.to(product.element, {
            motionPath: { path: geometry.paths[side][slot] },
            duration: stepSeconds,
            ease: wheelEase,
          }, 0);
          if (geometry.mobile && slot === featureSlot) {
            timeline.to(product.element, { scale: destination.scale, duration: stepTime(.72), ease: wheelEase }, 0);
          } else if (slot + 1 === featureSlot) {
            timeline.to(product.element, { scale: destination.scale * 1.018, duration: stepTime(.75), ease: wheelEase }, stepTime(.30))
              .to(product.element, { scale: destination.scale, duration: stepTime(.15), ease: 'sine.out' }, stepTime(1.05));
          } else {
            timeline.to(product.element, { scale: destination.scale, duration: stepSeconds, ease: wheelEase }, 0);
          }
        }));
        timeline.to(names[active], { yPercent: -106, duration: stepTime(.23), ease: 'power2.in' }, stepTime(.37))
          .set(names[active], { autoAlpha: 0 }, midpoint)
          .call(showName, [next], midpoint)
          .fromTo(names[next], { yPercent: 72, autoAlpha: 1 }, {
            yPercent: 0, duration: stepTime(.24), ease: 'power3.out', immediateRender: false,
          }, midpoint)
          .to(labelSurface, { scaleX: titleWidth(next), duration: stepTime(.52), ease: wheelEase }, stepTime(.35));
      }
      restartClock();
    }

    function finishOpening() {
      opening?.kill();
      opening = null;
      gsap.set(openingText, { clearProps: 'transform,opacity,visibility' });
      ready = true;
      place();
      restartClock();
      processRequest();
    }

    function reveal() {
      const elements = products.map(product => product.element);
      const backdrop = select('.print-hero-grid, .print-hero-glow');
      gsap.set(openingText, { clearProps: 'transform' });
      const textOffsets = openingText.map(element => {
        const rect = element.getBoundingClientRect();
        return {
          x: geometry.centerX - rect.left - rect.width / 2,
          y: geometry.centerY - rect.top - rect.height / 2,
        };
      });

      gsap.set(elements, { x: geometry.openingX, y: geometry.openingY, scale: .1, autoAlpha: 0 });
      gsap.set(openingText, {
        x: index => textOffsets[index].x, y: index => textOffsets[index].y, scale: .1, autoAlpha: 0,
      });
      gsap.set(backdrop, { opacity: 0, scale: .8 });
      opening = gsap.timeline({
        id: 'product-wheel-opening', paused: true, defaults: { duration: 1.4, ease: 'expo.out' },
      })
        .to(backdrop, { opacity: 1, scale: 1, duration: 1.1 }, 0)
        .to(elements, {
          x: index => position(products[index]).x, y: index => position(products[index]).y,
          scale: index => position(products[index]).scale, stagger: .05,
        }, 0)
        .to(elements, {
          autoAlpha: 1, duration: .42, ease: 'power2.out',
          stagger: index => .05 * index + (!geometry.mobile && products[index].slot > featureSlot ? .16 : 0),
        }, geometry.mobile ? .25 : .20)
        .to(openingText, { x: 0, y: 0, scale: 1, stagger: .1 }, .15)
        .to(openingText.slice(0, 3), { autoAlpha: 1, duration: .42, ease: 'power2.out', stagger: .1 }, .34)
        // On narrow screens the lower copy becomes visible once it clears the product stage.
        .to(openingText.slice(3), { autoAlpha: 1, duration: .42, ease: 'power2.out', stagger: .1 }, geometry.mobile ? 1.08 : .81)
        .call(finishOpening, [], 2.2);
      document.documentElement.removeAttribute(preparing);
      sync();
    }

    function resize() {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        const pending = requested;
        requested = undefined;
        const progress = opening && !reduced.matches ? opening.progress() : undefined;
        if (progress === undefined) opening?.progress(1);
        else opening.kill();
        step?.progress(1);
        measure();
        place();
        requested = pending;
        if (progress !== undefined) {
          reveal();
          opening.progress(progress, true);
        }
        processRequest();
      });
    }

    const values = { x: 0, y: 0 };
    const surfaces = select('.print-hero-parallax').map(element => ({
      x: gsap.quickSetter(element, 'x', 'px'),
      y: gsap.quickSetter(element, 'y', 'px'),
    }));
    function paintParallax() {
      surfaces.forEach(surface => { surface.x(values.x); surface.y(values.y); });
    }
    const aimX = gsap.quickTo(values, 'x', { duration: .4, ease: 'power3.out', onUpdate: paintParallax });
    const aimY = gsap.quickTo(values, 'y', { duration: .4, ease: 'power3.out', onUpdate: paintParallax });
    function stopParallax() {
      aimX.tween.pause();
      aimY.tween.pause();
      values.x = values.y = 0;
      paintParallax();
    }

    function connect() {
      showPause(paused, 'print-hero-products');
      pause.addEventListener('click', () => {
        paused = !paused;
        manual = false;
        showPause(paused, 'print-hero-products');
        sync();
        if (!paused) processRequest();
      });
      hero.addEventListener('click', event => {
        const product = event.target.closest('.print-hero-product');
        if (!product) return;
        requested = Number(product.dataset.product);
        manual = true;
        sync();
        processRequest();
      });
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
        processRequest();
      }, { threshold: 0 }).observe(hero);
      document.addEventListener('visibilitychange', () => { sync(); processRequest(); });
      window.addEventListener('resize', resize, { passive: true });
      new ResizeObserver(([entry]) => {
        if (entry.contentRect.width !== geometry.width || entry.contentRect.height !== geometry.height) resize();
      }).observe(productGroup);
      reduced.addEventListener('change', () => {
        resize();
        if (reduced.matches) gsap.set(products.map(product => product.float), { y: 0 });
        sync();
      });
      hero.addEventListener('pointermove', event => {
        if (geometry.mobile || !ready || paused || !onscreen() || !motionOK() || !finePointer.matches || event.pointerType !== 'mouse') return;
        aimX(((event.clientX - geometry.left) / geometry.width - .5) * 9);
        aimY(((event.clientY + scrollY - geometry.documentTop) / geometry.height - .5) * 7);
      }, { passive: true });
      hero.addEventListener('pointerleave', () => {
        if (!hero.hasAttribute('data-running')) return;
        aimX(0);
        aimY(0);
      });
    }

    preload(products.flatMap(product => product.images)).then(() => {
      const animate = !reduced.matches && document.documentElement.hasAttribute(preparing);
      hero.setAttribute('data-enhanced', '');
      products.forEach(product => { product.element.disabled = false; });
      measure();
      place();
      floating = gsap.to(products.map(product => product.float), {
        y: index => index % 2 ? -3.6 : 3.6,
        duration: index => 3.1 + index % 4 * .55,
        ease: 'sine.inOut', repeat: -1, yoyo: true, paused: true, stagger: .09,
      });
      connect();
      if (animate) reveal();
      else {
        document.documentElement.removeAttribute(preparing);
        finishOpening();
      }
    });
  }

  mountWheel();
})();

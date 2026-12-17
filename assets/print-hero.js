(() => {
  const hero = document.querySelector('#home');
  const label = document.querySelector('#print-hero-name');
  const names = [...label.children];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let inView = false;
  let timer;

  function clearTransition(name) {
    name.removeAttribute('data-exiting');
    name.removeAttribute('data-revealing');
  }

  function advance() {
    names.forEach(clearTransition);
    const outgoing = names[current];
    outgoing.removeAttribute('data-current');
    outgoing.setAttribute('data-exiting', '');

    current = (current + 1) % names.length;
    names[current].setAttribute('data-current', '');
    names[current].setAttribute('data-revealing', '');
  }

  function updateRotation() {
    clearInterval(timer);
    names.forEach(clearTransition);
    if (inView && !reducedMotion.matches && !document.hidden) {
      timer = setInterval(advance, 2000);
    }
  }

  label.addEventListener('animationend', ({ animationName, target }) => {
    if (animationName === 'print-hero-label-in') target.removeAttribute('data-revealing');
    if (animationName === 'print-hero-label-out') target.removeAttribute('data-exiting');
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateRotation();
  }).observe(hero);
  reducedMotion.addEventListener('change', updateRotation);
  document.addEventListener('visibilitychange', updateRotation);
})();

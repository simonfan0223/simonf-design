(() => {
  const menu = document.querySelector('.nav .wrap > div');
  if (!menu) return;

  const entries = Array.from(menu.querySelectorAll('a[href^="#"]'), link => {
    link.dataset.label = link.textContent;
    return { link, section: document.getElementById(link.hash.slice(1)) };
  }).filter(entry => entry.section);
  if (!entries.length) return;

  let active = null;
  let pending = false;
  function update() {
    pending = false;
    if (!menu.clientWidth) return;

    // Follow the reading area below the sticky header, including unlisted subsections.
    const top = menu.closest('nav').getBoundingClientRect().bottom;
    const line = top + (innerHeight - top) * 0.35;
    let current = null;
    for (const { link, section } of entries) {
      if (section.getBoundingClientRect().top > line) break;
      current = link;
    }
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      current = entries[entries.length - 1].link;
    }
    if (current === active) return;
    active?.removeAttribute('aria-current');
    active = current;
    if (!active) return;
    active.setAttribute('aria-current', 'location');

    // Only move the horizontal menu, never the document.
    if (menu.scrollWidth > menu.clientWidth) {
      const box = menu.getBoundingClientRect();
      const item = active.getBoundingClientRect();
      if (item.left < box.left) menu.scrollLeft += item.left - box.left;
      else if (item.right > box.right) menu.scrollLeft += item.right - box.right;
    }
  }
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  new ResizeObserver(schedule).observe(document.body);
  update();
})();

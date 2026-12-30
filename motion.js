// Let the browser own history, scroll restoration and cross-document snapshots.
(() => {
  const home = !!document.querySelector('.identity');
  const hero = document.querySelector('.hero .sm, .hero .fr > img, .hero > img, .hero .g > img');
  const brand = document.querySelector(home ? '#brand' : '.nav .home');
  const path = url => new URL(url).pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
  const root = path(new URL(home ? './' : '../', location.href));
  function prepare(event, other) {
    const vt = event.viewTransition;
    if (!vt) return;
    if (!other || matchMedia('(prefers-reduced-motion: reduce)').matches) return vt.skipTransition();
    const dest = path(other);
    const cover = home ? [...document.querySelectorAll('main a')].find(a => path(a.href) === dest)?.querySelector('figure')
                       : dest === root ? hero : null;
    if (!cover) return vt.skipTransition();
    const bounds = cover.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= innerHeight || !bounds.width) return vt.skipTransition();
    cover.style.viewTransitionName = 'cover';
    brand.style.viewTransitionName = 'wordmark';
    const clear = () => {
      cover.style.viewTransitionName = '';
      brand.style.viewTransitionName = '';
    };
    const ready = event.type === 'pageswap' ? vt.finished : vt.ready;
    ready.then(clear,clear);
  }
  addEventListener('pageswap', e => prepare(e, e.activation?.entry?.url));
  addEventListener('pagereveal', e => prepare(e, window.navigation?.activation?.from?.url));
})();

/* Menu, header color, video player, share button and the footer stamp. */
(function () {
  'use strict';

  var html = document.documentElement;
  var desktop = window.matchMedia('(min-width: 62rem)');

  /* Mobile menu -------------------------------------------------------------- */
  function menuIsOpen() { return html.classList.contains('menu-open'); }

  function setMenu(open, returnFocus) {
    var button = document.querySelector('.menu-toggle');
    html.classList.toggle('menu-open', open);
    if (button) {
      button.setAttribute('aria-expanded', String(open));
      button.querySelector('.menu-toggle__label').textContent = open ? 'Close' : 'Menu';
      if (returnFocus) button.focus();
    }
    /* Everything behind the open menu is out of reach until it closes */
    Array.prototype.forEach.call(document.body.children, function (child) {
      if (child.tagName === 'SCRIPT' || child.querySelector('.site-header')) return;
      child.inert = open;
    });
  }

  document.addEventListener('click', function (event) {
    if (event.target.closest('.menu-toggle')) { setMenu(!menuIsOpen()); return; }
    if (menuIsOpen() && event.target.closest('.site-nav a')) setMenu(false);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && menuIsOpen()) setMenu(false, true);
  });
  desktop.addEventListener('change', function () { if (menuIsOpen()) setMenu(false); });
  window.addEventListener('pageshow', function (event) { if (event.persisted && menuIsOpen()) setMenu(false); });

  /* The see-through header turns paper once the home page opening has gone by,
     or, on written stories, when the title reaches it ---- */
  var title = document.querySelector('.header-over-photo .story-hero h1');
  var opening = title || document.querySelector('.opening');
  if (opening) {
    var queued = false;
    var check = function () {
      queued = false;
      document.body.classList.toggle('past-opening', (title ? title.getBoundingClientRect().top : opening.getBoundingClientRect().bottom) <= 72);
    };
    var queue = function () { if (!queued) { queued = true; requestAnimationFrame(check); } };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    check();
  }

  /* YouTube loads only when someone presses play ------------------------------- */
  document.addEventListener('click', function (event) {
    var player = event.target.closest('a.player[data-youtube]');
    if (!player || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var id = player.getAttribute('data-youtube');
    if (!/^[\w-]{11}$/.test(id)) return;
    event.preventDefault();

    var frame = document.createElement('iframe');
    frame.title = player.getAttribute('data-title') || 'Video player';
    frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';

    var screen = document.createElement('div');
    screen.className = 'player';
    screen.appendChild(frame);
    player.replaceWith(screen);
    frame.focus();
  });

  /* Share ------------------------------------------------------------------------ */
  document.addEventListener('click', function (event) {
    var button = event.target.closest('[data-share]');
    if (!button) return;
    var canonical = document.querySelector('link[rel="canonical"]');
    var link = canonical ? canonical.href : location.href;
    if (navigator.share) {
      navigator.share({ title: document.title, url: link }).catch(function () {});
      return;
    }
    if (!navigator.clipboard) { button.textContent = link; return; }
    navigator.clipboard.writeText(link).then(function () {
      button.textContent = 'Link copied';
      setTimeout(function () { button.textContent = 'Share this story'; }, 2500);
    }, function () { button.textContent = link; });
  });

  /* Press the stamp and it lands again, never quite straight ------------------------ */
  document.addEventListener('click', function (event) {
    var stamp = event.target.closest('.stamp');
    if (!stamp) return;
    stamp.style.setProperty('--turn', (Math.random() * 14 - 7).toFixed(1) + 'deg');
    stamp.classList.remove('is-landing', 'is-waiting');
    void stamp.offsetWidth;
    stamp.classList.add('is-landing');
  });

  /* Footer year ------------------------------------------------------------------- */
  function setYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }
  document.addEventListener('csi:load', setYear);
  setYear();
}());

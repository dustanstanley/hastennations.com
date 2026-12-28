/* ==========================================================================
   CLIENT-SIDE INCLUDES
   <csi-include src="includes/header.html"></csi-include>

   Loads a shared piece of HTML into the page, so one file can serve the whole
   site. Paths start from the site's top folder. Each page says how far down it
   is with <html data-root="../"> and shared files write {{root}} before links.

   Only files in this site's own /includes/ folder are ever loaded.
   ========================================================================== */
(function () {
  'use strict';

  var html = document.documentElement;
  var root = html.getAttribute('data-root') || './';
  var base = new URL(root, document.baseURI);
  var folder = new URL('includes/', base);
  var requests = new Map();
  var waiting = 0;
  var announced = false;
  var MAX_DEPTH = 5;

  /* Switch on scroll effects early if the browser runs them by itself.
     motion.js looks after every other browser. */
  if (window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')) {
    html.classList.add('scroll-on');
  }

  function resolve(src) {
    var url;
    try { url = new URL(src, base); } catch (e) { return null; }
    var allowed = url.protocol === folder.protocol &&
      url.host === folder.host &&
      url.pathname.indexOf(folder.pathname) === 0;
    return allowed ? url.href : null;
  }

  function remember(url, text) {
    try { sessionStorage.setItem('csi:' + url, text); } catch (e) { /* storage is optional */ }
  }

  function recall(url) {
    try { return sessionStorage.getItem('csi:' + url); } catch (e) { return null; }
  }

  function load(url) {
    if (!requests.has(url)) {
      requests.set(url, fetch(url, { cache: 'no-cache' }).then(function (response) {
        if (!response.ok) throw new Error(response.status + ' for ' + url);
        return response.text();
      }).then(function (text) {
        remember(url, text);
        return text;
      }));
    }
    return requests.get(url);
  }

  function cleanPath(path) {
    return path.replace(/index\.html$/, '').replace(/\/?$/, '/');
  }

  /* Marks the menu link for the page, or section, the visitor is in */
  function markCurrent(scope) {
    var here = cleanPath(location.pathname);
    var home = cleanPath(base.pathname);
    scope.querySelectorAll('[data-nav] a[href]').forEach(function (link) {
      if (link.host !== location.host) return;
      var path = cleanPath(link.pathname);
      if (path === here) link.setAttribute('aria-current', 'page');
      else if (path !== home && here.indexOf(path) === 0) link.setAttribute('aria-current', 'true');
    });
  }

  function finish() {
    if (announced || waiting > 0 || document.readyState === 'loading') return;
    announced = true;
    document.dispatchEvent(new CustomEvent('csi:done'));
  }

  class CsiInclude extends HTMLElement {
    connectedCallback() {
      if (this.started) return;
      this.started = true;

      var url = resolve(this.getAttribute('src') || '');
      if (!url || this.isLooping(url)) {
        this.fail(new Error('Include not allowed: ' + this.getAttribute('src')));
        return;
      }
      this.url = url;

      var self = this;
      var saved = recall(url);
      if (saved !== null) this.show(saved);

      waiting += 1;
      load(url).then(function (text) {
        if (text !== saved) self.show(text);
      }).catch(function (error) {
        if (saved === null) self.fail(error);
      }).then(function () {
        waiting -= 1;
        finish();
      });
    }

    isLooping(url) {
      var depth = 0;
      var parent = this.parentElement && this.parentElement.closest('csi-include');
      while (parent) {
        depth += 1;
        if (parent.url === url || depth >= MAX_DEPTH) return true;
        parent = parent.parentElement && parent.parentElement.closest('csi-include');
      }
      return false;
    }

    show(text) {
      this.innerHTML = text.split('{{root}}').join(root);
      this.setAttribute('data-state', 'ready');
      markCurrent(this);
      this.dispatchEvent(new CustomEvent('csi:load', { bubbles: true, detail: { src: this.getAttribute('src') } }));
    }

    /* If a file cannot load, show the plain version kept inside <noscript> */
    fail(error) {
      var self = this;
      this.setAttribute('data-state', 'error');
      console.warn('[csi]', error.message);
      function showPlain() {
        var plain = self.querySelector('noscript');
        if (plain) { self.innerHTML = plain.textContent; markCurrent(self); }
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showPlain, { once: true });
      else showPlain();
    }
  }

  customElements.define('csi-include', CsiInclude);
  document.addEventListener('DOMContentLoaded', finish);

  window.Site = { root: root, base: base };
}());

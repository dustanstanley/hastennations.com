/* Builds story cards from data/stories.json and events from data/events.json.
   Everything is added as plain text, never as HTML. */
(function () {
  'use strict';

  var root = (window.Site && window.Site.root) || './';
  var base = (window.Site && window.Site.base) || new URL(root, document.baseURI);
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var files = {};

  function getData(path) {
    if (!files[path]) {
      files[path] = fetch(new URL(path, base).href, { cache: 'no-cache' }).then(function (response) {
        if (!response.ok) throw new Error(response.status + ' for ' + path);
        return response.json();
      });
    }
    return files[path];
  }

  function make(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  function parseDay(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
    return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
  }

  function longDate(day) {
    return day.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  /* "assets/img/photo.jpg" or a full https:// address both work */
  function imageUrl(value) {
    if (!value) return '';
    var url = new URL(value, base);
    return url.protocol === 'https:' || url.host === location.host ? url.href : '';
  }

  /* Stories ------------------------------------------------------------------- */
  function loadStories() {
    return getData('data/stories.json').then(function (data) {
      return data.stories.filter(function (story) {
        return /^[a-z0-9-]+$/.test(story.slug || '');
      }).sort(function (a, b) {
        return (b.date || '').localeCompare(a.date || '');
      });
    });
  }

  function playMark() {
    var ns = 'http://www.w3.org/2000/svg';
    var box = make('span', 'card__play');
    var svg = document.createElementNS(ns, 'svg');
    var shape = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 0 20 22');
    svg.setAttribute('aria-hidden', 'true');
    shape.setAttribute('d', 'M1 0l19 11L1 22z');
    shape.setAttribute('fill', 'currentColor');
    svg.appendChild(shape);
    box.appendChild(svg);
    return box;
  }

  function card(story, level) {
    var isVideo = story.type === 'video';
    var article = make('article', 'card');
    var link = make('a');
    link.href = root + 'stories/' + story.slug + '/';

    var media = make('div', 'card__media');
    media.style.viewTransitionName = 'story-' + story.slug;
    var src = imageUrl(story.image);
    if (!src && isVideo && /^[\w-]{11}$/.test(story.youtube || '')) {
      src = 'https://i.ytimg.com/vi/' + story.youtube + '/hqdefault.jpg';
    }
    if (src) {
      var img = make('img');
      img.loading = 'lazy';
      img.decoding = 'async';
      img.width = 1024;
      img.height = 684;
      img.alt = story.alt || '';
      if (story.focus) img.style.objectPosition = story.focus;
      img.src = src;
      media.appendChild(img);
    } else {
      var cover = make('div', 'card__cover', story.cover || story.title);
      cover.setAttribute('aria-hidden', 'true');
      media.appendChild(cover);
    }
    if (isVideo) media.appendChild(playMark());

    var body = make('div', 'card__body');
    var day = parseDay(story.date);
    var meta = [isVideo ? 'Watch' : 'Read', story.topic, day ? longDate(day) : ''].filter(Boolean).join(' / ');
    body.appendChild(make('p', 'card__meta', meta));
    body.appendChild(make(level, 'card__title', story.title));
    if (story.summary) body.appendChild(make('p', 'card__summary', story.summary));

    link.appendChild(media);
    link.appendChild(body);
    article.appendChild(link);
    return article;
  }

  function fill(target, stories) {
    var level = target.getAttribute('data-heading') === 'h2' ? 'h2' : 'h3';
    target.replaceChildren.apply(target, stories.map(function (story) { return card(story, level); }));
  }

  function currentSlug() {
    var match = /\/stories\/([^/]+)\/(?:index\.html)?$/.exec(location.pathname);
    return match ? match[1] : '';
  }

  function trouble(target) {
    target.replaceChildren(make('p', '', 'The stories could not load just now. Please refresh the page to try again.'));
  }

  function showLatest() {
    document.querySelectorAll('[data-latest-stories]:not([data-filled])').forEach(function (target) {
      target.setAttribute('data-filled', '');
      loadStories().then(function (stories) {
        var skip = currentSlug();
        var limit = Number(target.getAttribute('data-latest-stories')) || 3;
        fill(target, stories.filter(function (story) { return story.slug !== skip; }).slice(0, limit));
      }).catch(function () { trouble(target); });
    });
  }

  function showArchive() {
    var target = document.querySelector('[data-all-stories]');
    var form = document.querySelector('[data-filters]');
    if (!target || !form) return;
    var topicBox = form.querySelector('[data-topics]');
    var count = document.querySelector('[data-count]');
    var more = document.querySelector('[data-more]');
    var step = 13;
    var limit = step;

    loadStories().then(function (stories) {
      var topics = stories.map(function (s) { return s.topic; }).filter(function (t, i, all) { return t && all.indexOf(t) === i; });
      topics.forEach(function (topic) {
        var button = make('button', '', topic);
        button.type = 'button';
        button.setAttribute('data-topic', topic);
        topicBox.appendChild(button);
      });

      var query = new URLSearchParams(location.search);
      var state = {
        type: ['text', 'video'].indexOf(query.get('type')) > -1 ? query.get('type') : '',
        topic: topics.indexOf(query.get('topic')) > -1 ? query.get('topic') : ''
      };

      function press(attribute, value) {
        form.querySelectorAll('[' + attribute + ']').forEach(function (button) {
          button.setAttribute('aria-pressed', String(button.getAttribute(attribute) === value));
        });
      }

      function draw() {
        var shown = stories.filter(function (story) {
          return (!state.type || story.type === state.type) && (!state.topic || story.topic === state.topic);
        });
        press('data-type', state.type);
        press('data-topic', state.topic);
        fill(target, shown.slice(0, limit));
        if (more) more.hidden = shown.length <= limit;
        count.textContent = shown.length === 0 ? 'Nothing here yet. Try another choice.' :
          shown.length === 1 ? '1 story' : shown.length + ' stories, newest first';
      }

      if (more) {
        more.addEventListener('click', function () {
          var first = limit;
          limit += step - 1;
          draw();
          var next = target.children[first] && target.children[first].querySelector('a');
          if (next) next.focus({ preventScroll: true });
        });
      }

      form.addEventListener('click', function (event) {
        var button = event.target.closest('button');
        if (!button) return;
        if (button.hasAttribute('data-type')) state.type = button.getAttribute('data-type');
        if (button.hasAttribute('data-topic')) state.topic = button.getAttribute('data-topic');
        limit = step;
        var next = new URLSearchParams();
        if (state.type) next.set('type', state.type);
        if (state.topic) next.set('topic', state.topic);
        history.replaceState(null, '', location.pathname + (next.toString() ? '?' + next : ''));
        if (document.startViewTransition && !calm.matches) document.startViewTransition(draw);
        else draw();
      });

      form.hidden = false;
      draw();
    }).catch(function () { trouble(target); });
  }

  /* Events ----------------------------------------------------------------------- */
  /* One day, or two or more days when the event has an "endDate". */
  function eventRow(item, day, last) {
    var many = last > day;
    var join = last - day < 36 * 36e5 ? [' & ', ' and '] : [' to ', ' to '];
    function span(style, word) {
      /* The no-break space keeps "May 1" on one line */
      function show(date) { return date.toLocaleDateString('en-US', style).replace(' ', '\u00a0'); }
      return many ? show(day) + word + show(last) : show(day);
    }
    var row = make('article', 'event');
    var body = make('div');
    var year = last.getFullYear() === new Date().getFullYear() ? '' : ', ' + last.getFullYear();
    var side = make('div');
    var src = imageUrl(item.image);
    if (src) {
      var figure = make('figure', 'photo event__photo');
      var frame = make('div', 'photo__frame');
      var img = make('img');
      img.loading = 'lazy';
      img.width = 1000;
      img.height = 667;
      img.alt = item.alt || '';
      img.src = src;
      frame.appendChild(img);
      figure.appendChild(frame);
      if (item.credit) figure.appendChild(make('figcaption', '', item.credit));
      side.appendChild(figure);
    }
    /* Without a picture, the date takes the left side and the row stays short */
    if (!src) row.classList.add('event--plain');
    row.appendChild(side);
    var title = make('h3');
    var link = make('a', '', item.title);
    link.href = root + 'events/' + item.slug + '/';
    title.appendChild(link);
    (src ? body : side).appendChild(make('p', 'event__date', span({ month: 'short', day: 'numeric' }, join[0]) + year));
    if (item.kind) body.appendChild(make('p', 'event__kind', (item.test ? 'Test / ' : '') + item.kind));
    body.appendChild(title);
    var details = [item.repeats || span({ weekday: 'long' }, join[1]), item.time, item.place].filter(Boolean).join(' / ');
    body.appendChild(make('p', 'event__details', details));
    if (item.summary) body.appendChild(make('p', 'event__text', item.summary));
    var more = make('a', 'button', 'See the details');
    more.href = link.href;
    more.setAttribute('aria-label', 'See the details: ' + item.title);
    body.appendChild(more);
    row.appendChild(body);
    return row;
  }

  function showEvents() {
    var target = document.querySelector('[data-events]');
    if (!target) return;
    getData('data/events.json').then(function (data) {
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      var next = (data.events || []).map(function (item) {
        var day = parseDay(item.date);
        return { item: item, day: day, last: parseDay(item.endDate) || day };
      }).filter(function (entry) {
        return entry.item.title && /^[a-z0-9-]+$/.test(entry.item.slug || '') && entry.day && entry.last >= today;
      }).sort(function (a, b) { return a.day - b.day; });
      if (!next.length) return;
      var list = target.querySelector('[data-event-list]');
      var season = '';
      var rows = [];
      if (data.note) rows.push(make('p', 'test-note', data.note));
      next.forEach(function (entry) {
        /* A new season gets its own heading */
        if (entry.item.season && entry.item.season !== season) {
          season = entry.item.season;
          rows.push(make('h2', 'event-season', season));
        }
        rows.push(eventRow(entry.item, entry.day, entry.last));
      });
      list.replaceChildren.apply(list, rows);
      target.hidden = false;
      document.querySelector('[data-no-events]').hidden = true;
    }).catch(function () { /* the invitation already on the page stays */ });
  }

  /* An event's own page says so once the last day is over */
  function markPastEvent() {
    var note = document.querySelector('[data-event-ends]');
    var last = note && parseDay(note.dataset.eventEnds);
    if (last) note.hidden = new Date() < new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1);
  }

  document.addEventListener('csi:load', showLatest);
  showLatest();
  showArchive();
  showEvents();
  markPastEvent();
}());

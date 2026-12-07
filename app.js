(function () {
  'use strict';
  var data = window.WORKS || { items: [], counts: {}, channels: {} };
  var items = data.items || [];
  var LABEL = { '글': '블로그 글', '카드뉴스': '카드뉴스', '영상': '영상', '쇼츠': '쇼츠', '도구': '도구', '홈페이지': '홈페이지' };
  var CHIPS = [
    { id: 'all', name: '전체', types: null },
    { id: 'blog', name: '블로그 글', types: ['글'] },
    { id: 'card', name: '카드뉴스', types: ['카드뉴스'] },
    { id: 'video', name: '영상', types: ['영상', '쇼츠'] },
    { id: 'tool', name: '도구·홈페이지', types: ['도구', '홈페이지'] }
  ];
  var ICON = {
    '글': 'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h8',
    '카드뉴스': 'M4 5h12v14H4zM8 3h12v14',
    '도구': 'M14.5 4a4.5 4.5 0 0 0-4.3 5.9L4 16.1 7.9 20l6.2-6.2A4.5 4.5 0 0 0 20 9.5l-2.7 2.7-3-3L17 6.5A4.5 4.5 0 0 0 14.5 4z',
    '홈페이지': 'M3 5h18v14H3zM3 9h18M6 7h.01M8.5 7h.01'
  };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var today = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10); // 한국 날짜
  var $ = function (s) { return document.querySelector(s); };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function safeUrl(u) { return /^(https?:\/\/|lab\/)/.test(u || '') ? u : ''; }
  function md(d) { var p = d.split('-'); return (+p[1]) + '월 ' + (+p[2]) + '일'; }
  function dayTitle(d) {
    var p = d.split('-');
    var w = '일월화수목금토'.charAt(new Date(+p[0], p[1] - 1, +p[2]).getDay());
    return (d === today ? '오늘 · ' : '') + p[0] + '년 ' + (+p[1]) + '월 ' + (+p[2]) + '일 (' + w + ')';
  }
  function iconSvg(type) {
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(ns, 'path');
    p.setAttribute('d', ICON[type] || ICON['글']);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', '1.8');
    p.setAttribute('stroke-linejoin', 'round');
    s.appendChild(p);
    return s;
  }
  function cover(it) {
    var c = el('div', 'cover');
    c.appendChild(iconSvg(it.type));
    c.appendChild(el('b', null, it.title));
    return c;
  }

  function card(it) {
    var url = safeUrl(it.url);
    var root = el(url ? 'a' : 'div', 'card t-' + it.type);
    if (url) {
      root.href = url;
      if (/^https?:/.test(url)) { root.target = '_blank'; root.rel = 'noopener'; }
    }
    var media = el('div', 'media' + (it.type === '영상' || it.type === '쇼츠' ? (it.tall ? ' tall' : '') : ' top'));
    if (it.img) {
      var img = el('img');
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = '';
      img.src = it.img;
      img.onerror = function () { media.replaceChildren(cover(it)); };
      media.appendChild(img);
      if (it.type === '영상' || it.type === '쇼츠') media.appendChild(el('span', 'play'));
    } else {
      media.appendChild(cover(it));
    }
    root.appendChild(media);
    var body = el('div', 'body');
    var meta = el('div', 'meta');
    meta.appendChild(el('span', 'tag', LABEL[it.type] || it.type));
    meta.appendChild(el('span', null, md(it.date)));
    if (it.date === today) meta.appendChild(el('span', 'new', 'NEW'));
    body.appendChild(meta);
    body.appendChild(el('h3', null, it.title));
    if (it.desc) body.appendChild(el('p', 'desc', it.desc));
    if (!url) body.appendChild(el('p', 'local', '지금은 내 컴퓨터에서만 써요'));
    root.appendChild(body);
    return root;
  }

  // 숫자·업데이트 시각
  function countUp() {
    var c = data.counts || {};
    document.querySelectorAll('[data-count]').forEach(function (dd) {
      var to = c[dd.getAttribute('data-count')] || 0;
      if (reduce) { dd.textContent = to; return; }
      var t0 = null;
      function tick(t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / 900);
        dd.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }
  $('#updated').textContent = data.updated || '-';
  if (data.updated) $('#updated').setAttribute('datetime', data.updated.replace(' ', 'T') + '+09:00');

  // 채널 주소는 설정에서
  document.querySelectorAll('[data-ch]').forEach(function (a) {
    var u = (data.channels || {})[a.getAttribute('data-ch')];
    if (u) a.href = u;
    if (/^https?:/.test(a.href) && a.closest('.tiles, .foot, .cta')) { a.target = '_blank'; a.rel = 'noopener'; }
  });

  // 최근 줄
  var rail = $('#rail');
  items.slice(0, 10).forEach(function (it) { rail.appendChild(card(it)); });
  if (items[0] && items[0].date === today) $('#recent-h').textContent = '오늘 올라온 것';
  document.querySelectorAll('.arrow').forEach(function (b) {
    b.addEventListener('click', function () {
      rail.scrollBy({ left: rail.clientWidth * 0.9 * +b.getAttribute('data-dir'), behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  // 전체 기록: 종류 칩 + 찾기 + 더 보기
  var state = { chip: 'all', q: '', shown: 12 };
  var chipsBox = $('#chips');
  CHIPS.forEach(function (c) {
    var n = c.types ? items.filter(function (it) { return c.types.indexOf(it.type) > -1; }).length : items.length;
    if (!n && c.types) return;
    var b = el('button', 'chip', c.name);
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', c.id === state.chip ? 'true' : 'false');
    b.dataset.id = c.id;
    b.appendChild(el('span', null, n));
    b.addEventListener('click', function () {
      state.chip = c.id; state.shown = 12;
      chipsBox.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      render();
    });
    chipsBox.appendChild(b);
  });
  var timer;
  $('#q').addEventListener('input', function (e) {
    clearTimeout(timer);
    timer = setTimeout(function () { state.q = e.target.value.trim().toLowerCase(); state.shown = 12; render(); }, 120);
  });
  $('#moreBtn').addEventListener('click', function () { state.shown += 12; render(); });

  function render() {
    var chip = CHIPS.filter(function (c) { return c.id === state.chip; })[0];
    var list = items.filter(function (it) {
      if (chip.types && chip.types.indexOf(it.type) < 0) return false;
      if (state.q && (it.title + ' ' + (it.desc || '')).toLowerCase().indexOf(state.q) < 0) return false;
      return true;
    });
    var box = $('#list');
    box.replaceChildren();
    var lastDay = '', grid = null;
    list.slice(0, state.shown).forEach(function (it) {
      if (it.date !== lastDay) {
        lastDay = it.date;
        box.appendChild(el('h3', 'day', dayTitle(it.date)));
        grid = el('div', 'grid');
        box.appendChild(grid);
      }
      grid.appendChild(card(it));
    });
    $('#empty').hidden = list.length > 0;
    $('#moreBtn').hidden = list.length <= state.shown;
  }
  render();

  // 발자국
  (function steps() {
    var path = document.getElementById('trail');
    var g = document.getElementById('steps');
    if (!path || !path.getTotalLength) return;
    var ns = 'http://www.w3.org/2000/svg', L = path.getTotalLength(), N = 18;
    for (var i = 0; i < N; i++) {
      var at = L * (0.04 + 0.92 * i / (N - 1));
      var p = path.getPointAtLength(at), q = path.getPointAtLength(Math.min(L, at + 1));
      var ang = Math.atan2(q.y - p.y, q.x - p.x);
      var side = i % 2 ? 1 : -1;
      var x = p.x + Math.cos(ang + Math.PI / 2) * 9 * side;
      var y = p.y + Math.sin(ang + Math.PI / 2) * 9 * side;
      var e = document.createElementNS(ns, 'ellipse');
      e.setAttribute('cx', 0); e.setAttribute('cy', 0); e.setAttribute('rx', 7); e.setAttribute('ry', 4.2);
      e.setAttribute('class', 'step');
      var w = document.createElementNS(ns, 'g');
      w.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (ang * 180 / Math.PI).toFixed(1) + ')');
      e.style.animationDelay = (0.25 + i * 0.16) + 's';
      w.appendChild(e);
      g.appendChild(w);
    }
  })();

  // 이어지는 길 그림
  (function loop() {
    var g = document.getElementById('nodes');
    if (!g) return;
    var ch = data.channels || {};
    var nodes = [['블로그 글', ch['블로그']], ['카드뉴스', ch['인스타']], ['영상', ch['유튜브']], ['도구', ch['확인페이지']], ['반응', '#all']];
    var ns = 'http://www.w3.org/2000/svg';
    nodes.forEach(function (n, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / nodes.length;
      var x = 210 + 150 * Math.cos(a), y = 210 + 150 * Math.sin(a);
      var wrap = document.createElementNS(ns, 'g');
      wrap.setAttribute('class', 'node');
      var link = document.createElementNS(ns, 'a');
      if (n[1]) {
        link.setAttribute('href', n[1]);
        if (/^https?:/.test(n[1])) { link.setAttribute('target', '_blank'); link.setAttribute('rel', 'noopener'); }
      }
      var c = document.createElementNS(ns, 'circle');
      c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', 44);
      var t = document.createElementNS(ns, 'text');
      t.setAttribute('x', x.toFixed(1)); t.setAttribute('y', (y + 1).toFixed(1));
      t.textContent = n[0];
      link.appendChild(c); link.appendChild(t);
      wrap.appendChild(link);
      g.appendChild(wrap);
    });
  })();

  // 화면에 들어오면 나타나기
  var statsDone = false;
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (e.target.id === 'stats') { if (!statsDone) { statsDone = true; countUp(); } }
        else e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.reveal, #stats').forEach(function (x) { io.observe(x); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (x) { x.classList.add('in'); });
    countUp();
  }
})();

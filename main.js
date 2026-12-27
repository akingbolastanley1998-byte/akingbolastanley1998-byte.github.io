// Stanley Olufisayo portfolio: theme toggle, scroll reveals, counters, terminal.
(function () {
  var root = document.documentElement;
  var rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function still() { return rm || root.getAttribute('data-motion') === 'off'; }
  var onChange = []; // run when the theme or the pause button changes

  // ---- Theme toggle ----
  var btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') || 'dark';
      var next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      btn.setAttribute('aria-label', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      try { localStorage.setItem('theme', next); } catch (e) {}
      onChange.forEach(function (f) { f(); });
    });
  }

  // ---- Pause animation button ----
  var mb = document.getElementById('motion-toggle');
  if (mb) {
    var label = function () { mb.textContent = still() ? 'Play animation' : 'Pause animation'; };
    label();
    mb.addEventListener('click', function () {
      var off = !still();
      if (off) root.setAttribute('data-motion', 'off'); else root.removeAttribute('data-motion');
      try { localStorage.setItem('motion', off ? 'off' : 'on'); } catch (e) {}
      label();
      onChange.forEach(function (f) { f(); });
    });
  }

  // ---- Count up ----
  function countUp(b) {
    var n = parseInt(b.dataset.count, 10) || 0;
    if (still()) { b.textContent = n; return; }
    var t = 1300, s = null;
    function f(now) {
      if (s === null) s = now;
      var p = Math.min(1, (now - s) / t);
      b.textContent = Math.round(n * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }

  if (still()) document.querySelectorAll('[data-count]').forEach(countUp);

  // ---- Scroll reveal ----
  var revs = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    revs.forEach(function (x) { x.classList.add('in'); });
    document.querySelectorAll('[data-count]').forEach(countUp);
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        setTimeout(function () { e.target.classList.add('done'); }, 1100);
        io.unobserve(e.target);
        if (e.target.matches('[data-count]')) countUp(e.target);
        e.target.querySelectorAll('[data-count]').forEach(countUp);
      });
    }, { threshold: 0.18 });
    revs.forEach(function (x) { io.observe(x); });
    // Any counter not inside a .reveal
    document.querySelectorAll('[data-count]').forEach(function (b) {
      if (!b.closest('.reveal')) io.observe(b);
    });
  }

  // ---- Terminal typing: two short scenes, in turn ----
  var el = document.getElementById('tt');
  if (el) {
    var scenes = [[
      { t: '$ whoami', c: 'cmd' },
      { t: 'stanley_olufisayo // cyber security, UK', c: 'out' },
      { t: '$ cat findings.json | jq .critical', c: 'cmd' },
      { t: '[CRITICAL] SQLi -> admin login bypass', c: 'crit' },
      { t: '[CRITICAL] JWT alg:none -> forged token', c: 'crit' },
      { t: '$ ./retest.sh --after-fix', c: 'cmd' },
      { t: '4/4 attacks BLOCKED \u2713 fixes verified', c: 'ok' }
    ], [
      { t: '$ cat robot-study.txt', c: 'cmd' },
      { t: 'target: our own robot, our own network', c: 'out' },
      { t: 'prompt injection: 11 of 11 held', c: 'ok' },
      { t: 'settings page: no login', c: 'crit' },
      { t: 'taken over in under 2 seconds', c: 'crit' },
      { t: '$ cat next-step.txt', c: 'cmd' },
      { t: 'reported to the maker, paper on arXiv \u2713', c: 'ok' }
    ]];
    var sc = 0, li = 0, ch = 0, span = null, timer = null;
    var showAll = function () {
      el.textContent = '';
      scenes[sc].forEach(function (l, i) {
        var s = document.createElement('span');
        s.className = l.c; s.textContent = (i ? '\n' : '') + l.t;
        el.appendChild(s);
      });
    };
    var step = function () {
      var lines = scenes[sc];
      if (li >= lines.length) {
        timer = setTimeout(function () { sc = (sc + 1) % scenes.length; li = 0; ch = 0; span = null; el.textContent = ''; step(); }, 4200);
        return;
      }
      var l = lines[li];
      if (!span) {
        if (li > 0) el.appendChild(document.createTextNode('\n'));
        span = document.createElement('span');
        span.className = l.c;
        el.appendChild(span);
      }
      span.textContent = l.t.slice(0, ch);
      ch++;
      var wait = l.c === 'cmd' ? 40 : 11;
      if (ch > l.t.length) { li++; ch = 0; span = null; wait = l.c === 'cmd' ? 240 : 90; }
      timer = setTimeout(step, wait);
    };
    var startTerm = function () {
      clearTimeout(timer);
      if (still()) { showAll(); return; }
      li = 0; ch = 0; span = null; el.textContent = '';
      timer = setTimeout(step, 450);
    };
    startTerm();
    var was = still();
    onChange.push(function () { if (still() !== was) { was = still(); startTerm(); } });
  }

  // ---- Scroll: progress bar and timeline ----
  var bar = document.querySelector('.progress'), tl = document.querySelector('.timeline'), queued = false, drawn = 0;
  function onScroll() {
    queued = false;
    var max = root.scrollHeight - innerHeight;
    if (bar) bar.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max) : 0);
    if (tl) {
      var r = tl.getBoundingClientRect();
      drawn = still() ? 1 : Math.max(drawn, Math.min(1, (innerHeight * 0.85 - r.top) / r.height));
      tl.style.setProperty('--t', drawn);
    }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  onChange.push(queue);
  onScroll();

  // ---- Pointer: card light and terminal tilt (mouse only) ----
  if (matchMedia('(hover:hover)').matches) {
    document.querySelectorAll('.card,.skillcol,.contact-card,.note-row,.feature,.project-wide,.cta-band').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    var hero = document.querySelector('.hero'), term = document.querySelector('.term');
    if (hero && term) {
      hero.addEventListener('pointermove', function (e) {
        if (still()) return;
        var r = hero.getBoundingClientRect();
        term.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 12 + 'deg');
        term.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * 9 + 'deg');
      });
      hero.addEventListener('pointerleave', function () { term.style.setProperty('--rx', '0deg'); term.style.setProperty('--ry', '0deg'); });
    }
  }

  // ---- Network behind the page heading: a node turns red (flaw found), then green (closed) ----
  var host = document.querySelector('.hero,.head');
  if (host) {
    var cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.className = 'net'; cv.setAttribute('aria-hidden', 'true');
    host.insertBefore(cv, host.firstChild);
    var W = 0, H = 0, N = [], packets = [], flaw = null, nextFlaw = 1200, last = 0, raf = 0, seen = true, col = {}, mouse = null, LINK = 150;
    var colours = function () {
      var s = getComputedStyle(root);
      ['blue', 'cyan', 'grn', 'bad'].forEach(function (k) { col[k] = s.getPropertyValue('--' + k).trim(); });
      col.a = root.getAttribute('data-theme') === 'light' ? 0.55 : 0.75;
    };
    var size = function () {
      var d = Math.min(devicePixelRatio || 1, 1.5), w = host.clientWidth, h = host.clientHeight;
      if (w === W && Math.abs(h - H) < 60 && N.length) return;
      W = w; H = h; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
      var n = Math.max(12, Math.min(60, Math.round(W * H / 13000)));
      N = []; packets = []; flaw = null;
      for (var i = 0; i < n; i++) N.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.022, vy: (Math.random() - 0.5) * 0.022, r: 1.4 + Math.random() * 1.6 });
    };
    var dot = function (x, y, r, c, a) { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); };
    var draw = function (now, dt) {
      g.clearRect(0, 0, W, H);
      var i, j, a, b, dist, links = [];
      for (i = 0; i < N.length; i++) {
        a = N[i];
        a.x += a.vx * dt; a.y += a.vy * dt;
        if (a.x < 0 || a.x > W) a.vx = a.x < 0 ? Math.abs(a.vx) : -Math.abs(a.vx);
        if (a.y < 0 || a.y > H) a.vy = a.y < 0 ? Math.abs(a.vy) : -Math.abs(a.vy);
      }
      g.lineWidth = 1; g.strokeStyle = col.blue;
      for (i = 0; i < N.length; i++) for (j = i + 1; j < N.length; j++) {
        a = N[i]; b = N[j]; dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < LINK) { links.push([a, b]); g.globalAlpha = (1 - dist / LINK) * 0.45 * col.a; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
      }
      if (mouse) { g.strokeStyle = col.cyan; N.forEach(function (n) { var m = Math.hypot(n.x - mouse.x, n.y - mouse.y); if (m < 180) { g.globalAlpha = (1 - m / 180) * 0.7 * col.a; g.beginPath(); g.moveTo(n.x, n.y); g.lineTo(mouse.x, mouse.y); g.stroke(); } }); }
      N.forEach(function (n) { dot(n.x, n.y, n.r, col.cyan, 0.6 * col.a); });
      if (packets.length < 7 && links.length && Math.random() < 0.06) { var l = links[Math.floor(Math.random() * links.length)]; packets.push({ a: l[0], b: l[1], t: 0 }); }
      packets = packets.filter(function (p) {
        p.t += dt / 1100; if (p.t >= 1) return false;
        dot(p.a.x + (p.b.x - p.a.x) * p.t, p.a.y + (p.b.y - p.a.y) * p.t, 2.2, col.cyan, col.a); return true;
      });
      if (!flaw && now > nextFlaw) flaw = { n: N[Math.floor(Math.random() * N.length)], s: now };
      if (flaw) {
        var t = now - flaw.s, fixed = t > 1700, u = fixed ? (t - 1700) / 1300 : (t % 850) / 850;
        g.strokeStyle = fixed ? col.grn : col.bad; g.lineWidth = 1.6; g.globalAlpha = Math.max(0, 1 - u) * col.a;
        g.beginPath(); g.arc(flaw.n.x, flaw.n.y, 5 + u * (fixed ? 34 : 16), 0, 6.3); g.stroke();
        dot(flaw.n.x, flaw.n.y, 4, fixed ? col.grn : col.bad, fixed ? Math.max(0, 1 - u) : 1);
        if (t > 3000) { flaw = null; nextFlaw = now + 900; }
      }
      g.globalAlpha = 1;
    };
    var loop = function (now) {
      raf = requestAnimationFrame(loop);
      var dt = now - last; if (dt < 30) return;
      last = now; draw(now, Math.min(dt, 60));
    };
    var run = function () {
      cancelAnimationFrame(raf); colours(); size();
      if (still()) { flaw = null; nextFlaw = Infinity; packets = []; draw(0, 0); return; }
      if (nextFlaw === Infinity) nextFlaw = performance.now() + 900;
      if (seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); }
    };
    run();
    onChange.push(run);
    addEventListener('resize', run);
    document.addEventListener('visibilitychange', run);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; run(); }).observe(host);
    if (matchMedia('(hover:hover)').matches) {
      host.addEventListener('pointermove', function (e) { var r = host.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
      host.addEventListener('pointerleave', function () { mouse = null; });
    }
  }
})();

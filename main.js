// Stanley Akingbola portfolio — theme toggle, scroll reveals, counters, terminal.
(function () {
  var rm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // ---- Theme toggle ----
  var btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') || 'dark';
      var next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      btn.setAttribute('aria-label', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  // ---- Count up ----
  function countUp(b) {
    var n = parseInt(b.dataset.count, 10) || 0;
    if (rm) { b.textContent = n; return; }
    var t = 850, s = null;
    function f(now) {
      if (s === null) s = now;
      var p = Math.min(1, (now - s) / t);
      b.textContent = Math.round(n * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }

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

  // ---- Terminal typing ----
  var el = document.getElementById('tt');
  if (el) {
    var lines = [
      { t: '$ whoami', c: 'cmd' },
      { t: 'stanley_akingbola  //  cyber security, UK', c: 'out' },
      { t: '$ cat findings.json | jq .critical', c: 'cmd' },
      { t: '[CRITICAL] SQLi -> admin login bypass', c: 'crit' },
      { t: '[CRITICAL] JWT alg:none -> forged token', c: 'crit' },
      { t: '$ ./retest.sh --after-fix', c: 'cmd' },
      { t: '4/4 attacks BLOCKED  \u2713  fixes verified', c: 'ok' }
    ];
    if (rm) {
      el.innerHTML = lines.map(function (l) {
        return '<span class="' + l.c + '">' + l.t + '</span>';
      }).join('\n') + '\n';
    } else {
      var li = 0, ch = 0;
      el.textContent = '';
      var span = null;
      function step() {
        if (li >= lines.length) return;
        var l = lines[li];
        if (!span) {
          if (li > 0) el.appendChild(document.createTextNode('\n'));
          span = document.createElement('span');
          span.className = l.c;
          el.appendChild(span);
        }
        span.textContent = l.t.slice(0, ch);
        ch++;
        if (ch > l.t.length) { li++; ch = 0; span = null; setTimeout(step, l.c === 'cmd' ? 240 : 90); }
        else setTimeout(step, l.c === 'cmd' ? 40 : 11);
      }
      setTimeout(step, 450);
    }
  }
})();

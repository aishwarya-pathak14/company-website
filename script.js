(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var EMAIL = 'kleano.sisodia@gmail.com';

  /* Toast */
  var toast = $('#toast'), toastTimer;
  function showToast(msg) {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 1800);
  }

  /* Mobile drawer */
  var menuBtn = $('#menuBtn'), nav = $('#nav'), scrim = $('#scrim');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    scrim.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  scrim.addEventListener('click', function () { setMenu(false); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.matchMedia('(min-width:861px)').addEventListener('change', function () { setMenu(false); });

  /* Active section highlighting */
  var links = $$('.nav a[href^="#"]:not(.nav-cta)');
  var sections = links.map(function (a) { return $(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) {
            var on = a.getAttribute('href') === '#' + en.target.id;
            a.classList.toggle('active', on);
            if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) io.observe(s); });
  }

  /* Service tabs */
  var tabs = $$('[role=tab]');
  function openTab(id, focus) {
    tabs.forEach(function (t) {
      var on = t.id === 'tab-' + id;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
      if (on && focus) t.focus();
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { openTab(t.id.replace('tab-', '')); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (n) { e.preventDefault(); openTab(n.id.replace('tab-', ''), true); }
    });
  });
  $$('[data-open-tab]').forEach(function (a) {
    a.addEventListener('click', function () { openTab(a.getAttribute('data-open-tab')); });
  });

  /* Client filter + search */
  var chips = $$('.chip'), items = $$('#clientList li'), count = $('#clientCount');
  var search = $('#clientSearch'), empty = $('#clientEmpty'), sector = 'all';
  function applyFilter() {
    var q = search.value.trim().toLowerCase(), shown = 0;
    items.forEach(function (li) {
      var ok = (sector === 'all' || li.dataset.sector === sector) && li.textContent.toLowerCase().indexOf(q) > -1;
      li.hidden = !ok; if (ok) shown++;
    });
    count.textContent = 'Showing ' + shown + ' of ' + items.length + ' clients';
    empty.hidden = shown > 0;
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      sector = c.dataset.sector;
      chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c); });
      applyFilter();
    });
  });
  search.addEventListener('input', applyFilter);
  applyFilter();

  /* Copy to clipboard */
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }
  $$('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.dataset.copy;
      var done = function () {
        var old = b.textContent; b.textContent = 'Copied!'; b.classList.add('done');
        showToast('Copied: ' + text);
        setTimeout(function () { b.textContent = old; b.classList.remove('done'); }, 1600);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else { fallbackCopy(text); done(); }
    });
  });

  /* Inquiry form */
  var form = $('#inquiry'), success = $('#success');
  var rules = {
    name: function (v) { return v.length < 2 ? 'Enter your name (at least 2 characters).' : ''; },
    phone: function (v) { var d = v.replace(/[\s\-+()]/g, ''); return /^(91)?[6-9]\d{9}$|^0\d{9,11}$/.test(d) ? '' : 'Enter a valid Indian mobile number (10 digits) or a landline with area code.'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a valid email address, such as name@company.com.'; },
    service: function (v) { return v ? '' : 'Choose the service you need.'; },
    message: function (v) { return v.length < 10 ? 'Add a short message (at least 10 characters) about your site and needs.' : ''; }
  };
  function check(id) {
    var el = $('#' + id), msg = rules[id](el.value.trim());
    $('#err-' + id).textContent = msg;
    el.classList.toggle('invalid', !!msg);
    el.classList.toggle('valid', !msg);
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    return !msg;
  }
  Object.keys(rules).forEach(function (id) {
    var el = $('#' + id);
    el.addEventListener('blur', function () { check(id); });
    el.addEventListener('input', function () { if (el.classList.contains('invalid')) check(id); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (id) { if (!check(id) && !firstBad) firstBad = $('#' + id); });
    if (firstBad) { firstBad.focus(); return; }
    var org = $('#org').value.trim();
    var body = 'Name: ' + $('#name').value.trim() +
      (org ? '\nOrganization: ' + org : '') +
      '\nPhone: ' + $('#phone').value.trim() +
      '\nEmail: ' + $('#email').value.trim() +
      '\nService needed: ' + $('#service').value +
      '\n\nMessage:\n' + $('#message').value.trim();
    var url = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Inquiry: ' + $('#service').value) + '&body=' + encodeURIComponent(body);
    $('#mailFallback').href = url;
    form.hidden = true; success.hidden = false; success.focus();
    window.location.href = url;
  });
  $('#again').addEventListener('click', function () {
    form.reset();
    $$('.valid,.invalid', form).forEach(function (el) { el.classList.remove('valid', 'invalid'); });
    $$('.err', form).forEach(function (p) { p.textContent = ''; });
    success.hidden = true; form.hidden = false; $('#name').focus();
  });

  /* Back to top + footer year */
  var toTop = $('#toTop');
  window.addEventListener('scroll', function () { toTop.hidden = window.scrollY < 600; }, { passive: true });
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  $('#year').textContent = new Date().getFullYear();
})();

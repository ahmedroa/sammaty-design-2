/* سماعتي — تفاعلات التصميم (v6): شريط الإعلان، قائمة الجوال، تبويبات الشاشة، ظهور الأقسام،
   العدّادات، قائمة المدن، وعدّاد أحرف الرسالة (كما في v2). إرسال النماذج نفسه في clone.js. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, en = (root.lang || '').toLowerCase().indexOf('en') === 0;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = function (q, r) { return [].slice.call((r || d).querySelectorAll(q)); };

  /* ---- شريط الإعلان: يختفي إذا أغلقه الزائر إلى نهاية الزيارة ---- */
  var ann = d.querySelector('.ann button');
  if (ann) ann.addEventListener('click', function () {
    root.classList.add('no-ann');
    try { sessionStorage.smAnn = '1'; } catch (e) { /* خصوصية المتصفح */ }
  });

  /* ---- قائمة الجوال ---- */
  var burger = d.querySelector('.burger'), sheet = d.getElementById('sheet');
  function toggle(open) {
    if (!sheet) return;
    sheet.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (burger) {
    burger.addEventListener('click', function () { toggle(sheet.hidden); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) { toggle(false); burger.focus(); } });
    d.addEventListener('click', function (e) { if (!sheet.hidden && !e.target.closest('.top')) toggle(false); });
  }

  /* ---- تبويبات الشاشة في أول الرئيسية ---- */
  all('[data-tabs]').forEach(function (box) {
    var tabs = all('[role=tab]', box), panes = all('[role=tabpanel]', box), rail = all('.rail p', box), bar = box.querySelector('.pills');
    function pick(i, focus) {
      tabs.forEach(function (t, k) {
        t.setAttribute('aria-selected', k === i ? 'true' : 'false');
        if (k === i) t.removeAttribute('tabindex'); else t.tabIndex = -1;
        panes[k].classList.toggle('on', k === i);
        if (rail[k]) rail[k].classList.toggle('on', k === i);
      });
      box.setAttribute('data-on', i);
      if (focus) tabs[i].focus({ preventScroll: true });
      // التبويب المختار يبقى ظاهراً داخل الشريط (يحرّك الشريط فقط، لا الصفحة)
      if (bar.scrollWidth > bar.clientWidth + 2) {
        var a = bar.getBoundingClientRect(), b = tabs[i].getBoundingClientRect();
        bar.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: calm ? 'auto' : 'smooth' });
      }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      t.addEventListener('keydown', function (e) {
        var next = en ? 'ArrowRight' : 'ArrowLeft', prev = en ? 'ArrowLeft' : 'ArrowRight', n = tabs.length;
        var to = e.key === next ? (i + 1) % n : e.key === prev ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
        if (to > -1) { e.preventDefault(); pick(to, true); }
      });
    });
  });

  /* ---- الأسئلة: واحد مفتوح فقط (للمتصفحات التي لا تدعم details name) ---- */
  all('.acc details').forEach(function (x, i, list) {
    x.addEventListener('toggle', function () { if (x.open) list.forEach(function (y) { if (y !== x) y.open = false; }); });
  });

  /* ---- ظهور الأقسام، والعدّادات (الرقم النهائي مكتوب في الصفحة أصلاً) ---- */
  var rv = all('.rv');
  function count(el) {
    var to = +el.getAttribute('data-n'), t0 = null;
    (function step(ts) {
      if (ts) {
        t0 = t0 || ts;
        var p = Math.min(1, (ts - t0) / 1200);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
        if (p === 1) return;
      }
      requestAnimationFrame(step);
    })();
  }
  function show(el) {
    el.classList.add('in');
    if (!calm) all('[data-n]', el).forEach(count);
  }
  if (calm || !('IntersectionObserver' in window)) rv.forEach(show);
  else {
    rv.forEach(function (el) {                       // المتجاورة تظهر واحدة بعد الثانية
      var sib = [].filter.call(el.parentNode.children, function (c) { return c.classList.contains('rv'); }), i = sib.indexOf(el);
      if (i > 0) el.style.setProperty('--wait', Math.min(i, 4) * 70 + 'ms');
    });
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); show(x.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    rv.forEach(function (el) { io.observe(el); });
  }

  /* ---- قائمة المدن في نموذج التوظيف (نفس ملف v2) ---- */
  var city = d.querySelector('select[data-src]');
  if (city) fetch(city.getAttribute('data-src')).then(function (r) { return r.json(); }).then(function (list) {
    list.forEach(function (c) {
      var o = d.createElement('option');
      o.value = c.value; o.textContent = c.label;
      if (c.value) city.appendChild(o);
    });
  }).catch(function () { /* تبقى «اختر المدينة» */ });

  /* ---- عدّاد أحرف الرسالة: 500 كحد أقصى (كما في v2) ---- */
  all('.elementor-form textarea').forEach(function (ta) {
    var c = d.createElement('div'), word = en ? 'Character' : 'حرف';
    ta.maxLength = 500; c.className = 'count'; ta.after(c);
    function paint() { c.textContent = ta.value.length + ' / 500 ' + word; c.classList.toggle('near', ta.value.length > 470); }
    ta.addEventListener('input', paint); paint();
  });
})();

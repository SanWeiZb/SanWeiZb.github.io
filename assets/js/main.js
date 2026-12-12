/* =========================================================
   main.js — 滚动出现、导航高亮、页脚年份
   只依赖浏览器原生 API。
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- 1. 滚动出现 ---------- */
  var revealEls = Array.prototype.slice.call(
    document.querySelectorAll('[data-reveal]')
  );

  // 给分组里的元素排个队，出现时错开一点
  Array.prototype.forEach.call(
    document.querySelectorAll('[data-stagger]'),
    function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.style.setProperty('--d', i * 80 + 'ms');
      });
    }
  );

  function show(el) {
    el.classList.add('is-in');
  }

  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            show(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(show);
  }

  // 告诉页头的兜底脚本：动效已经接管了
  window.__revealReady = true;

  /* ---------- 2. 导航高亮 ---------- */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('[data-spy]')
  );

  if (navLinks.length) {
    var current = null;

    var setCurrent = function (id) {
      if (id === current) return;
      current = id;
      navLinks.forEach(function (a) {
        a.classList.toggle('is-current', a.getAttribute('data-spy') === id);
      });
    };

    var ticking = false;

    var update = function () {
      ticking = false;
      // 以视口中偏上的位置作为判定线
      var line = window.scrollY + window.innerHeight * 0.32;
      var best = null;

      navLinks.forEach(function (a) {
        var el = document.getElementById(a.getAttribute('data-spy'));
        if (!el) return;
        var top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= line) best = a.getAttribute('data-spy');
      });

      setCurrent(best);
    };

    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------- 3. 页脚年份 ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- 4. 键盘：Esc 关闭输入焦点 ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.activeElement) {
      var tag = document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'BUTTON') document.activeElement.blur();
    }
  });

  // 调试用：控制台里能看到版本
  root.dataset.site = 'sanweizb';
})();

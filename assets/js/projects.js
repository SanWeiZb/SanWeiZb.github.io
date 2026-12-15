/* =========================================================
   projects.js — GitHub 项目展示
   读取 data/projects.json 并渲染成卡片。
   加项目：在 projects 数组前面补一个 { name, desc, url, lang, tags }。
   ========================================================= */
(function () {
  'use strict';

  var wrap = document.getElementById('projectsList');
  if (!wrap) return;

  var LANG_COLORS = {
    'Java': '#b07219',
    'JavaScript': '#f1e05a',
    'TypeScript': '#3178c6',
    'CSS': '#563d7c',
    'HTML': '#e34c26',
    'Python': '#3572a5',
    'C++': '#f34b7d',
    'C#': '#178600',
    'Shell': '#89e051',
    'Rust': '#dea584',
    'Go': '#00add8'
  };

  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function error(text) {
    wrap.textContent = '';
    wrap.appendChild(make('p', 'projects-empty', text));
  }

  function render(items) {
    wrap.textContent = '';

    if (!items.length) {
      error('还没有项目，过段时间再来看看。');
      return;
    }

    items.forEach(function (p) {
      var a = make('a', 'project');
      a.href = p.url || '#';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', '在 GitHub 查看 ' + (p.name || '项目'));

      var top = make('div', 'project-top');
      top.appendChild(make('span', 'project-name', String(p.name || '未命名')));

      var arrow = make('span', 'project-arrow');
      arrow.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M7 17L17 7M9 7h8v8"/></svg>';
      top.appendChild(arrow);

      a.appendChild(top);
      a.appendChild(make('p', 'project-desc', String(p.desc || '')));

      if (p.tags && p.tags.length) {
        var tags = make('ul', 'project-tags');
        p.tags.forEach(function (t) {
          tags.appendChild(make('li', '', String(t)));
        });
        a.appendChild(tags);
      }

      var meta = make('div', 'project-meta');

      if (p.lang) {
        var lang = make('span', 'project-lang');
        var dot = make('i', 'lang-dot');
        dot.style.background = LANG_COLORS[p.lang] || 'var(--orange)';
        lang.appendChild(dot);
        lang.appendChild(document.createTextNode(String(p.lang)));
        meta.appendChild(lang);
      }

      if (p.stars > 0) {
        meta.appendChild(make('span', 'project-stars', '★ ' + p.stars));
      }

      if (meta.childNodes.length) a.appendChild(meta);
      wrap.appendChild(a);
    });
  }

  if (!window.fetch) {
    error('项目列表暂时读不出来。');
    return;
  }

  fetch('data/projects.json', { cache: 'no-cache' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (data) {
      var raw = Array.isArray(data) ? data : data && data.projects;
      render(
        Array.isArray(raw)
          ? raw.filter(function (p) {
              return p && p.name;
            })
          : []
      );
    })
    .catch(function () {
      error('项目暂时读不出来，刷新试试。');
    });
})();

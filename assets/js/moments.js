/* =========================================================
   moments.js — 个人动态
   读取 data/moments.json 并渲染成时间线。
   加一条动态：在 moments 数组最前面补一个 { "date": "YYYY-MM-DD", "text": "..." }。
   ========================================================= */
(function () {
  'use strict';

  var list = document.getElementById('momentsList');
  if (!list) return;

  function render(items) {
    list.textContent = '';

    if (!items.length) {
      var empty = document.createElement('li');
      empty.className = 'moments-empty';
      empty.textContent = '还没有动态，过段时间再来看看。';
      list.appendChild(empty);
      return;
    }

    items.forEach(function (m) {
      var li = document.createElement('li');
      li.className = 'moment';

      var date = document.createElement('time');
      date.className = 'moment-date';
      date.dateTime = String(m.date || '');
      date.textContent = String(m.date || '').replace(/-/g, '.');

      var text = document.createElement('p');
      text.className = 'moment-text';
      text.textContent = String(m.text || '');

      li.appendChild(date);
      li.appendChild(text);
      list.appendChild(li);
    });
  }

  function normalize(data) {
    var raw = Array.isArray(data) ? data : data && data.moments;
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (m) {
      return m && (m.text || m.date);
    });
  }

  if (!window.fetch) {
    render([]);
    return;
  }

  fetch('data/moments.json', { cache: 'no-cache' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (data) {
      render(normalize(data));
    })
    .catch(function () {
      list.textContent = '';
      var li = document.createElement('li');
      li.className = 'moments-empty';
      li.textContent = '动态暂时读不出来，刷新试试。';
      list.appendChild(li);
    });
})();

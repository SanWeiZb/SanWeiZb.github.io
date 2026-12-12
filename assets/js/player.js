/* =========================================================
   player.js — 歌单播放器
   · 歌单来自 data/playlist.json（读不到就用内置示例）
   · 支持导入本地音频（拖拽或选择文件），只在本机播放
   · 记住音量 / 随机 / 单曲循环
   ========================================================= */
(function () {
  'use strict';

  var audio = document.getElementById('audio');
  if (!audio) return;

  /* ---------- 元素 ---------- */
  var el = {
    list: document.getElementById('playlistList'),
    count: document.getElementById('playlistCount'),
    status: document.getElementById('playerStatus'),
    title: document.getElementById('trackTitle'),
    artist: document.getElementById('trackArtist'),
    tCur: document.getElementById('tCur'),
    tDur: document.getElementById('tDur'),
    seek: document.getElementById('seek'),
    vol: document.getElementById('vol'),
    play: document.getElementById('btnPlay'),
    prev: document.getElementById('btnPrev'),
    next: document.getElementById('btnNext'),
    shuffle: document.getElementById('btnShuffle'),
    repeat: document.getElementById('btnRepeat'),
    mute: document.getElementById('btnMute'),
    file: document.getElementById('fileInput'),
    deck: document.querySelector('.deck')
  };

  /* ---------- 兜底歌单 ---------- */
  var FALLBACK = [
    {
      title: '夜航（示例音轨）',
      artist: 'SanWeiZb',
      src: 'assets/audio/demo-night-drift.wav'
    }
  ];

  /* ---------- 状态 ---------- */
  var tracks = [];
  var index = -1;
  var uid = 0;
  var seeking = false;
  var statusTimer = 0;

  var prefs = {
    volume: 0.8,
    shuffle: false,
    repeat: false
  };

  /* ---------- 偏好读写 ---------- */
  var STORE = 'swz.player.v1';

  function loadPrefs() {
    try {
      var raw = window.localStorage.getItem(STORE);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (typeof saved.volume === 'number') prefs.volume = Math.min(1, Math.max(0, saved.volume));
      if (typeof saved.shuffle === 'boolean') prefs.shuffle = saved.shuffle;
      if (typeof saved.repeat === 'boolean') prefs.repeat = saved.repeat;
    } catch (e) {
      /* 隐私模式下 localStorage 可能不可用，忽略即可 */
    }
  }

  function savePrefs() {
    try {
      window.localStorage.setItem(STORE, JSON.stringify(prefs));
    } catch (e) {}
  }

  /* ---------- 小工具 ---------- */
  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) return '0:00';
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function say(msg, ms) {
    if (!el.status) return;
    el.status.textContent = msg || '';
    window.clearTimeout(statusTimer);
    if (msg) {
      statusTimer = window.setTimeout(function () {
        el.status.textContent = '';
      }, ms || 4200);
    }
  }

  function cleanName(name) {
    var n = String(name || '未命名').replace(/\.[a-z0-9]{2,5}$/i, '');
    return n.replace(/[_]+/g, ' ').trim() || '未命名';
  }

  function isAudio(file) {
    return (
      (file.type && file.type.indexOf('audio/') === 0) ||
      /\.(mp3|wav|ogg|oga|m4a|flac|aac|opus|weba)$/i.test(file.name || '')
    );
  }

  /* ---------- 播放列表数据 ---------- */
  function normalize(raw) {
    var out = [];
    (raw || []).forEach(function (item) {
      if (!item || !item.src) return;
      out.push({
        uid: 't' + ++uid,
        title: String(item.title || '未命名曲目'),
        artist: String(item.artist || '未知艺术家'),
        src: String(item.src),
        local: false,
        duration: typeof item.duration === 'number' && item.duration > 0 ? item.duration : null
      });
    });
    return out;
  }

  function loadPlaylist() {
    if (!window.fetch) {
      tracks = normalize(FALLBACK);
      boot();
      return;
    }

    fetch('data/playlist.json', { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        var raw = Array.isArray(data) ? data : data && data.tracks;
        tracks = normalize(raw);
        if (!tracks.length) {
          tracks = normalize(FALLBACK);
          say('歌单是空的，先用示例音轨顶着');
        }
        boot();
      })
      .catch(function () {
        // 本地直接打开 index.html 时 fetch 会失败，属于正常情况
        tracks = normalize(FALLBACK);
        boot();
      });
  }

  /* ---------- 渲染 ---------- */
  function render() {
    if (!el.list) return;
    el.list.textContent = '';

    if (!tracks.length) {
      var empty = document.createElement('li');
      empty.className = 'playlist-empty';
      empty.innerHTML =
        '歌单还是空的。把音频放进 <strong>assets/audio/</strong>，' +
        '再到 <strong>data/playlist.json</strong> 里登记一行就行。';
      el.list.appendChild(empty);
      if (el.count) el.count.textContent = '0';
      return;
    }

    tracks.forEach(function (t, i) {
      var li = document.createElement('li');
      li.className = 'track-row' + (i === index ? ' is-active' : '');
      li.dataset.uid = t.uid;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'track';
      btn.setAttribute('aria-label', (i === index ? '正在播放：' : '播放：') + t.title);

      var no = document.createElement('span');
      no.className = 'track-i';
      no.textContent = String(i + 1).padStart(2, '0');

      var info = document.createElement('span');
      var name = document.createElement('span');
      name.className = 'track-name';
      name.textContent = t.title;

      var artist = document.createElement('span');
      artist.className = 'track-artist';
      artist.textContent = t.artist;
      if (t.local) {
        var tag = document.createElement('span');
        tag.className = 'track-tag';
        tag.textContent = '本地';
        artist.appendChild(tag);
      }

      info.appendChild(name);
      info.appendChild(artist);

      var len = document.createElement('span');
      len.className = 'track-len';
      len.textContent = t.duration ? fmt(t.duration) : '--:--';

      btn.appendChild(no);
      btn.appendChild(info);
      btn.appendChild(len);
      btn.addEventListener('click', function () {
        select(i, true);
      });

      li.appendChild(btn);

      if (t.local) {
        var x = document.createElement('button');
        x.type = 'button';
        x.className = 'track-x';
        x.setAttribute('aria-label', '从列表移除：' + t.title);
        x.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
          'stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
        x.addEventListener('click', function (e) {
          e.stopPropagation();
          removeTrack(i);
        });
        li.appendChild(x);
      }

      el.list.appendChild(li);
    });

    if (el.count) el.count.textContent = String(tracks.length);
  }

  function paintRow() {
    if (!el.list) return;
    Array.prototype.forEach.call(el.list.children, function (li) {
      if (!li.dataset || !li.dataset.uid) return;
      var t = findByUid(li.dataset.uid);
      li.classList.toggle('is-active', !!t && t === tracks[index]);
    });
  }

  function findByUid(id) {
    for (var i = 0; i < tracks.length; i++) {
      if (tracks[i].uid === id) return tracks[i];
    }
    return null;
  }

  /* ---------- 播放控制 ---------- */
  function select(i, autoplay) {
    if (i < 0 || i >= tracks.length) return;
    index = i;
    var t = tracks[i];

    audio.src = t.src;
    audio.load();

    if (el.title) el.title.textContent = t.title;
    if (el.artist) el.artist.textContent = t.artist;
    if (el.tDur) el.tDur.textContent = t.duration ? fmt(t.duration) : '0:00';
    if (el.tCur) el.tCur.textContent = '0:00';
    setSeekFill(0);

    paintRow();

    if (autoplay) play();
  }

  function play() {
    if (!tracks.length) {
      say('歌单是空的，先导入歌曲，或者往 assets/audio 里放歌');
      return;
    }
    if (index < 0) {
      select(0, false);
    }
    var p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function (err) {
        if (err && err.name === 'NotAllowedError') {
          say('浏览器拦住了自动播放，按一下播放键就行');
        } else if (err && err.name === 'NotSupportedError') {
          say('这个格式浏览器放不了，试试 mp3 / m4a / ogg');
        } else {
          say('播放失败：这首歌可能没有上传成功');
        }
      });
    }
  }

  function toggle() {
    if (audio.paused) play();
    else audio.pause();
  }

  function step(dir) {
    if (!tracks.length) return;
    if (index < 0) {
      select(0, true);
      return;
    }
    var next = index + dir;
    if (next >= tracks.length) next = 0;
    if (next < 0) next = tracks.length - 1;
    select(next, true);
  }

  function randomNext() {
    if (tracks.length < 2) return index;
    var n = index;
    for (var guard = 0; guard < 30 && n === index; guard++) {
      n = Math.floor(Math.random() * tracks.length);
    }
    return n;
  }

  function forward(auto) {
    if (!tracks.length) return;
    if (prefs.shuffle) {
      select(randomNext(), auto);
    } else {
      select(index + 1 >= tracks.length ? 0 : index + 1, auto);
    }
  }

  /* ---------- 进度与音量 ---------- */
  function setSeekFill(ratio) {
    var pct = Math.min(100, Math.max(0, ratio * 100));
    if (el.seek) el.seek.style.setProperty('--p', pct + '%');
  }

  function setVolFill(ratio) {
    var pct = Math.min(100, Math.max(0, ratio * 100));
    if (el.vol) el.vol.style.setProperty('--v', pct + '%');
  }

  function syncTime() {
    if (seeking) return;
    var d = audio.duration;
    if (!isFinite(d) || d <= 0) {
      if (el.tCur) el.tCur.textContent = '0:00';
      return;
    }
    if (el.tCur) el.tCur.textContent = fmt(audio.currentTime);
    if (el.tDur) el.tDur.textContent = fmt(d);
    if (el.seek) el.seek.value = String(Math.round((audio.currentTime / d) * 1000));
    setSeekFill(audio.currentTime / d);
  }

  /* ---------- 音轨探测时长 ---------- */
  function probe(t) {
    if (!t || t.duration) return;
    var a = new Audio();
    a.preload = 'metadata';
    a.src = t.src;
    a.addEventListener(
      'loadedmetadata',
      function () {
        if (isFinite(a.duration) && a.duration > 0) {
          t.duration = a.duration;
          var row = el.list && el.list.querySelector('[data-uid="' + t.uid + '"]');
          var len = row && row.querySelector('.track-len');
          if (len) len.textContent = fmt(a.duration);
        }
        a.src = '';
      },
      { once: true }
    );
    a.addEventListener(
      'error',
      function () {
        a.src = '';
      },
      { once: true }
    );
  }

  function probeAll() {
    // 一首一首来，避免同时开一堆连接
    var i = 0;
    var stepOnce = function () {
      if (i >= tracks.length) return;
      var t = tracks[i++];
      probe(t);
      window.setTimeout(stepOnce, 260);
    };
    stepOnce();
  }

  /* ---------- 导入本地歌曲 ---------- */
  function addFiles(fileList) {
    var files = Array.prototype.slice.call(fileList || []).filter(isAudio);
    if (!files.length) {
      say('没认出音频文件，试试 mp3 / m4a / wav / ogg');
      return;
    }

    var firstNew = tracks.length;

    files.forEach(function (f) {
      var url;
      try {
        url = URL.createObjectURL(f);
      } catch (e) {
        return;
      }
      tracks.push({
        uid: 't' + ++uid,
        title: cleanName(f.name),
        artist: '本地文件',
        src: url,
        local: true,
        duration: null
      });
    });

    render();
    var added = tracks.length - firstNew;
    if (!added) return;

    say('已导入 ' + added + ' 首本地歌曲；刷新页面后会清空');

    tracks.slice(firstNew).forEach(probe);

    if (index < 0) select(firstNew, false);
    else paintRow();
  }

  function removeTrack(i) {
    var t = tracks[i];
    if (!t || !t.local) return;

    if (t.local && t.src.indexOf('blob:') === 0) {
      try {
        URL.revokeObjectURL(t.src);
      } catch (e) {}
    }

    tracks.splice(i, 1);

    if (i === index) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      index = -1;
      if (el.title) el.title.textContent = '还没有播放';
      if (el.artist) el.artist.textContent = '选一首，或者导入你本地的歌';
      if (el.tCur) el.tCur.textContent = '0:00';
      if (el.tDur) el.tDur.textContent = '0:00';
      if (el.seek) el.seek.value = '0';
      setSeekFill(0);
    } else if (i < index) {
      index -= 1;
    }

    render();
    say('已移除：' + t.title);
  }

  /* ---------- 事件绑定 ---------- */
  function bind() {
    if (el.play) el.play.addEventListener('click', toggle);
    if (el.prev) el.prev.addEventListener('click', function () { step(-1); });
    if (el.next) el.next.addEventListener('click', function () { forward(true); });

    if (el.shuffle) {
      el.shuffle.addEventListener('click', function () {
        prefs.shuffle = !prefs.shuffle;
        el.shuffle.setAttribute('aria-pressed', String(prefs.shuffle));
        savePrefs();
        say(prefs.shuffle ? '随机播放：开' : '随机播放：关', 1800);
      });
    }

    if (el.repeat) {
      el.repeat.addEventListener('click', function () {
        prefs.repeat = !prefs.repeat;
        el.repeat.setAttribute('aria-pressed', String(prefs.repeat));
        savePrefs();
        say(prefs.repeat ? '单曲循环：开' : '单曲循环：关', 1800);
      });
    }

    if (el.mute) {
      el.mute.addEventListener('click', function () {
        audio.muted = !audio.muted;
        document.body.classList.toggle('is-muted', audio.muted);
        el.mute.setAttribute('aria-label', audio.muted ? '取消静音' : '静音');
      });
    }

    audio.addEventListener('play', function () {
      document.body.classList.add('is-playing');
      if (el.play) {
        el.play.setAttribute('aria-pressed', 'true');
        el.play.setAttribute('aria-label', '暂停');
      }
    });

    audio.addEventListener('pause', function () {
      document.body.classList.remove('is-playing');
      if (el.play) {
        el.play.setAttribute('aria-pressed', 'false');
        el.play.setAttribute('aria-label', '播放');
      }
    });

    audio.addEventListener('timeupdate', syncTime);
    audio.addEventListener('loadedmetadata', syncTime);
    audio.addEventListener('durationchange', syncTime);

    audio.addEventListener('ended', function () {
      if (prefs.repeat) {
        audio.currentTime = 0;
        play();
      } else {
        forward(true);
      }
    });

    audio.addEventListener('error', function () {
      if (!audio.getAttribute('src')) return;
      say('这首歌打不开：文件可能没上传，或者浏览器不支持这个格式');
    });

    if (el.seek) {
      el.seek.addEventListener('input', function () {
        var d = audio.duration;
        if (!isFinite(d) || d <= 0) return;
        var v = Number(el.seek.value) / 1000;
        setSeekFill(v);
        if (el.tCur) el.tCur.textContent = fmt(v * d);
      });
      el.seek.addEventListener('change', function () {
        var d = audio.duration;
        if (!isFinite(d) || d <= 0) return;
        audio.currentTime = (Number(el.seek.value) / 1000) * d;
        syncTime();
      });
      // 拖动过程中别让 timeupdate 抢走进度条
      el.seek.addEventListener('pointerdown', function () { seeking = true; });
      window.addEventListener('pointerup', function () { seeking = false; });
    }

    if (el.vol) {
      el.vol.addEventListener('input', function () {
        var v = Number(el.vol.value) / 100;
        audio.volume = v;
        audio.muted = false;
        document.body.classList.remove('is-muted');
        prefs.volume = v;
        setVolFill(v);
        savePrefs();
      });
    }

    if (el.file) {
      el.file.addEventListener('change', function () {
        addFiles(el.file.files);
        el.file.value = '';
      });
    }

    /* 拖拽导入 */
    if (el.deck) {
      ['dragenter', 'dragover'].forEach(function (type) {
        el.deck.addEventListener(type, function (e) {
          e.preventDefault();
          e.stopPropagation();
          el.deck.classList.add('is-drag');
        });
      });
      ['dragleave', 'drop'].forEach(function (type) {
        el.deck.addEventListener(type, function (e) {
          e.preventDefault();
          e.stopPropagation();
          if (type === 'dragleave' && e.relatedTarget && el.deck.contains(e.relatedTarget)) return;
          el.deck.classList.remove('is-drag');
        });
      });
      el.deck.addEventListener('drop', function (e) {
        if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
      });
    }

    // 防止把文件拖到页面别处时浏览器直接打开它
    ['dragover', 'drop'].forEach(function (type) {
      window.addEventListener(type, function (e) {
        if (el.deck && el.deck.contains(e.target)) return;
        e.preventDefault();
      });
    });

    // 空格 / 方向键：焦点在页面（非输入控件）时控制播放
    document.addEventListener('keydown', function (e) {
      var t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      if (e.key === ' ' && t === document.body) {
        e.preventDefault();
        toggle();
      }
    });
  }

  /* ---------- 启动 ---------- */
  function boot() {
    bind();

    audio.volume = prefs.volume;
    if (el.vol) el.vol.value = String(Math.round(prefs.volume * 100));
    setVolFill(prefs.volume);

    if (el.shuffle) el.shuffle.setAttribute('aria-pressed', String(prefs.shuffle));
    if (el.repeat) el.repeat.setAttribute('aria-pressed', String(prefs.repeat));

    render();

    if (tracks.length) {
      select(0, false); // 先选中第一首，但不自动播（浏览器也不允许）
    }

    probeAll();
  }

  loadPrefs();
  loadPlaylist();
})();

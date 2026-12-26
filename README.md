# SanWeiZb

个人主页：[sanweizb.github.io](https://sanweizb.github.io)

写 Minecraft 模组，偶尔听歌。

## 页面

- **项目** — 从 `data/projects.json` 读取
- **动态** — 从 `data/moments.json` 读取
- **音乐** — 歌单播放器，曲目在 `data/playlist.json`

## 修改

- 加项目：编辑 `data/projects.json`
- 发动态：编辑 `data/moments.json`
- 加歌：把音频放进 `assets/audio/`，在 `data/playlist.json` 里加一条

## 结构

```
index.html
assets/
  css/style.css
  js/main.js
  js/projects.js
  js/moments.js
  js/player.js
  audio/
  favicon.svg
data/
  projects.json
  moments.json
  playlist.json
```

## 本地预览

直接打开 `index.html`；或者 `python -m http.server 8000`。

## 版权

个人项目，保留所有权利，详见 [LICENSE](LICENSE)。

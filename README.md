# SanWeiZb

个人主页 —— 深色底、橙色细线，一个玩家的网络门牌号。

**在线访问：[sanweizb.github.io](https://sanweizb.github.io)**

## 页面

| 区块 | 内容 |
| --- | --- |
| 首屏 | 名字、自我介绍、玩家资料卡 |
| 关于我 | 简介与几个小事实 |
| 常驻战场 | CS2 / PUBG / Minecraft |
| 技能 | 进度条与标签 |
| GitHub 项目 | 仓库卡片，链接到 GitHub |
| 个人动态 | 按日期排列的简短动态 |
| 深夜电台 | 音乐播放器 |

## 技术

纯静态 HTML / CSS / JavaScript，**零依赖、零构建**——没有框架、没有 npm、没有编译步骤。

> 整套页面由 AI（DeepSeek Harness）编写，人类负责提需求和验收。

- 全站使用系统字体，不请求任何第三方资源，国内访问不受外部 CDN 影响
- 响应式，从手机到宽屏一套代码
- 尊重 `prefers-reduced-motion`，关掉动画偏好时自动降级
- 播放器支持播放列表、随机、单曲循环、进度拖拽、键盘操作，以及本地文件导入（拖拽或选择）

## 结构

```
index.html              页面结构与全部文案
assets/
  css/style.css         样式；配色变量在文件顶部 :root
  js/main.js            滚动出现动画、导航高亮
  js/projects.js        GitHub 项目卡片渲染
  js/moments.js         个人动态渲染
  js/player.js          音乐播放器
  audio/                音频文件
  favicon.svg           站点图标
data/playlist.json      歌单清单
data/projects.json      GitHub 项目列表
data/moments.json       个人动态
.nojekyll               让 GitHub Pages 跳过 Jekyll 处理
```

## 本地预览

直接双击 `index.html` 即可；用 `file://` 打开时浏览器不允许读取 `data/playlist.json`，
播放器会自动退回内置示例音轨——部署到线上就正常了。

想更接近真实环境：

```bash
python -m http.server 8000
# 打开 http://localhost:8000
```

---

个人项目，内容与美术资源保留所有权利，详见 [LICENSE](LICENSE)。

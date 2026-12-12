# SanWeiZb 的个人网站

一个纯静态的个人主页：深色底 + 橙色线条，包含「关于我 / 常驻战场 / 技能 / 深夜电台（音乐播放器）」四块。
零依赖、零构建——没有框架、没有 npm、没有编译步骤，改完文件刷新就生效。

在线地址（部署后）：**https://sanweizb.github.io**

---

## 一、先在本机看一眼

直接双击 `index.html` 用浏览器打开就行。

> 用 `file://` 方式打开时，浏览器出于安全策略不让读取 `data/playlist.json`，
> 播放器会自动退回内置的示例音轨——这是正常的，部署到网上就好了。

想更接近真实环境，可以起一个本地服务器（有 Python 的话）：

```powershell
cd "D:\Minecraft\DeepSeek Harness\GithubWeb"
python -m http.server 8000
# 然后浏览器打开 http://localhost:8000
```

---

## 二、部署到 GitHub Pages（免费）

你的 GitHub 用户名是 `SanWeiZb`，所以仓库名要用 **`SanWeiZb.github.io`**，
这样网址才是最干净的 `https://sanweizb.github.io`。

### 1. 建仓库

1. 登录 GitHub，右上角 **+** → **New repository**。
2. **Repository name** 填 `SanWeiZb.github.io`（一个字都不能差）。
3. 可见性选 **Public**。
   > 免费账号的 Pages 只支持公开仓库，选 Private 会打不开。
4. 不要勾选 "Add a README file"，直接 **Create repository**。

### 2. 上传文件

> **刚建好的空仓库页面上没有 `Add file` 按钮**——它要等仓库里有第一个文件之后才会出现。
> 空仓库会显示一个 "Quick setup" 蓝色区域，那行灰字里有一个蓝色链接
> **uploading an existing file**，点它就进入上传页。
> 也可以直接打开 `https://github.com/SanWeiZb/SanWeiZb.github.io/upload`。

1. 点 **uploading an existing file**（或上面的直链）。
2. 打开本地文件夹 `D:\Minecraft\DeepSeek Harness\GithubWeb`，
   `Ctrl + A` 全选，**整个拖进页面中间的虚线框**：
   - `index.html`
   - `assets/` 整个文件夹
   - `data/` 整个文件夹
   - `README.md`

   > 一定要**拖文件夹**（Edge / Chrome 支持，会保留目录结构）。
   > 旁边那个 "choose your files" 按钮只能选单个文件、选不了文件夹，别用它传 `assets` 和 `data`。
3. 等文件名全部出现在列表里，点页面底部的绿色 **Commit changes**。
4. 提交完回到仓库首页，这时 `Add file` 按钮才会出现。

> **`.nojekyll` 怎么传？**
> 它是隐藏文件，拖拽常常会漏掉。上传完其它文件后，在仓库页点 **Add file** → **Create new file**，
> 文件名填 `.nojekyll`，内容留空，直接 Commit 即可。
> 它的作用是让 GitHub 不要用 Jekyll 处理你的站点——没有它，以下划线开头的文件/文件夹可能会被吞掉。

### 3. 打开 Pages

1. 仓库页 → **Settings** → 左侧 **Pages**。
2. **Source** 选 **Deploy from a branch**。
3. **Branch** 选 `main`，文件夹选 `/ (root)`，点 **Save**。
4. 等 1～2 分钟，刷新这个设置页，顶部会出现
   `Your site is live at https://sanweizb.github.io/`。

### 4. 收工

浏览器打开 **https://sanweizb.github.io** 就能看到了。

> 网址里是**全小写**的，GitHub 用户名虽然写成 `SanWeiZb`，访问时用小写也一样。

---

## 三、以后怎么改

所有内容都在仓库网页上直接改，不用装任何软件：点开文件 → 右上角铅笔图标 → 改 → Commit。
提交后等半分钟到一分钟，刷新网页就是新的了。

### 改文案

打开 `index.html`，搜这些词就能定位：

| 想改什么 | 搜什么 |
| --- | --- |
| 浏览器标签页标题 / 分享预览 | `<title>`、`og:title`、`og:description` |
| 首屏那几行介绍 | `hero-lead` |
| 首屏标签 | `hero-tags` |
| 活跃时段、常驻城市 | `hero-meta` |
| 右侧玩家卡 | `idcard-body` |
| 关于我正文 | `about-copy` |
| 几个小事实 | `facts` |
| 三个游戏卡片 | `class="game"` |
| 技能条（数字和百分比） | `bar-row`（`82` 和 `--v:82%` 两处一起改） |
| 标签云 | `tag-cloud` |
| 页脚邮箱 | `mailto:hello@example.com` |

改技能条时记得两边对齐，比如想改成 75：

```html
<div class="bar-label"><span>枪法与压枪</span><em>75</em></div>
<div class="bar"><i style="--v:75%"></i></div>
```

### 加歌

1. 把音频文件传到 `assets/audio/`（仓库页 **Add file** → **Upload files**）。
2. 打开 `data/playlist.json`，在 `tracks` 数组里加一项：

```json
{
  "title": "歌名",
  "artist": "歌手",
  "src": "assets/audio/文件名.mp3"
}
```

3. 提交，刷新网页，歌就会出现在列表里。

**注意**

- 单个文件不超过 **100 MB**，整个仓库建议 **1 GB** 以内。
- 仓库是公开的，**别传有版权的商业音乐**。
- 除了 mp3，`.m4a` / `.ogg` / `.wav` 也可以；`.flac` 在部分浏览器（比如 Safari）不能播。
- 播放器支持「导入本地歌曲」（点按钮或把文件拖进面板），但那只是自己临时听，刷新就没了。

### 换配色

`assets/css/style.css` 最上面有一段 `:root`，改这几个就行：

```css
--bg: #07070a;        /* 背景 */
--orange: #ff6a13;    /* 主强调色 */
--violet: #7c5cff;    /* 次强调色 */
--text: #ececf1;      /* 正文颜色 */
```

---

## 四、常见问题

**打不开 / 404**
- 确认仓库名是 `SanWeiZb.github.io`，可见性是 Public。
- 确认 Settings → Pages 里已经有绿色/蓝色的成功提示。
- 第一次部署有时要等几分钟。

**页面出来了但样式全丢**
多半是 `assets` 目录结构传坏了。正确结构：

```
index.html
.nojekyll
assets/css/style.css
assets/js/main.js
assets/js/player.js
assets/audio/...
assets/favicon.svg
data/playlist.json
```

**改了代码但网页没变**
浏览器缓存。按 `Ctrl + F5` 强制刷新；刚提交的话再等一分钟。

**歌点了没反应**
打开浏览器控制台（F12）看报错。最常见是 `src` 路径写错，或者文件根本没传上去。

**字太小 / 太挤**
`style.css` 里搜 `--maxw`（整体宽度）和 `.section` 的 `padding` 调一调。

---

## 五、文件都是干什么的

```
index.html              页面内容和结构，改文案都在这里
.nojekyll               告诉 GitHub 别用 Jekyll 处理
assets/
  css/style.css         全部样式，配色变量在最顶部
  js/main.js            滚动出现动画、导航高亮
  js/player.js          音乐播放器（歌单、播放控制、本地导入）
  audio/                放歌的地方，附带说明
  favicon.svg           标签页小图标
data/playlist.json      歌单清单
```

---

## 六、以后可以加的

这些都不难，想要随时说：

- 文章 / 日记列表页（`posts/` 目录 + 一个列表页）
- 更多游戏、或者一段「最近在玩」的动态
- 访问统计（不蒜子、Umami 这类不花钱的方案）
- 评论区（giscus，基于 GitHub Discussions，免服务器）
- 一个真正的「作品集」板块，配截图墙

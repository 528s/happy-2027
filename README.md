# 2027 新年快乐 · 把喜悦传给下一位

一个适合在微信里打开、转发，并配上图片发朋友圈的 2027 新年祝福单页。朱砂红、鎏金团花、书法题字与纸签，把「接住喜悦、抽一签好彩头、把祝福传给下一位」串成一次轻量的互动。

**在线体验：** <https://528s.github.io/happy-2027/>

<img src="assets/poster.jpg" width="420" alt="2027 新年快乐海报：朱砂红底、鎏金团花、书法新年快乐与二维码">

## 可以玩什么

- **接住这份喜悦**：首屏自动升起暖金烟花；点按钮再次点亮烟花并撒下金箔。
- **新岁第一签**：8 支签文，随机抽取且不会连续重复；可以点按钮，也可以直接点签纸。
- **把喜悦分享给朋友**：支持系统分享的浏览器会调起系统面板；微信内会提示用右上角「···」转发；其他环境会自动复制祝福文案和链接。
- **保存新年海报**：1080×1440 竖版海报，带可识别二维码；弹窗内可长按图片保存，也可点击下载。
- **细节适配**：320px 小屏到桌面、手机横屏、刘海屏安全区；键盘可操作的弹窗与焦点循环；在系统开启「减少动态效果」时不自动放烟花、不播放动画。
- **纯静态**：没有后端、没有统计脚本、没有 Cookie；运行时不会请求任何外部域名。

## 怎么发朋友圈

1. 在微信里打开线上地址，点「接住这份喜悦」看一场烟花，再下滑抽一支新年签。
2. 点「保存新年海报」→ 长按图片保存到相册（或点「保存海报」下载）。
3. 把链接转给朋友：好友打开后，点微信右上角「···」选择「分享到朋友圈」。
4. 页面在微信内无法自动替你发布朋友圈（这是微信的限制），所以页面里已经放了清晰的右上角转发提示；你可以把海报图片和链接搭配发布。

> 微信对分享卡片的标题与封面有缓存。如果更换了标题或 `assets/og-cover.jpg` 后仍显示旧版，可在链接后加一个查询参数再分享，或等待缓存过期。

## 本地预览

无需安装依赖、无需构建：

```bash
cd happy-2027
python3 -m http.server 2027
# 打开 http://127.0.0.1:2027/
```

微信/系统分享需要 HTTPS 或 localhost 环境；本地预览中分享按钮会走「复制祝福和链接」路径。

## 目录结构

```text
happy-2027/
├── index.html                 # 页面结构、文案与分享元信息
├── styles.css                 # 朱砂红 × 鎏金视觉、响应式与动效降级
├── main.js                    # 烟花、抽签、分享、海报弹窗
├── .nojekyll                  # 告诉 GitHub Pages 不要走 Jekyll
├── assets/
│   ├── poster.jpg             # 1080×1440 新年海报
│   ├── og-cover.jpg           # 1200×630 链接分享封面
│   ├── qr.png                 # 指向线上地址的二维码
│   ├── rosette.svg            # 鎏金团花
│   ├── grain.png              # 纸张颗粒
│   ├── favicon.png            # 64×64 站点图标
│   ├── apple-touch-icon.png   # 180×180 主屏图标
│   └── fonts/                 # 自托管字体子集及 OFL 授权文本
├── scripts/
│   ├── poster.html            # 海报设计源稿（1080×1440）
│   ├── og.html                # 分享封面源稿（1200×630）
│   ├── icon.html              # 图标源稿（256×256）
│   └── fetch-fonts.py         # 重新生成字体子集
└── vendor/
    ├── confetti.browser.js    # canvas-confetti 1.9.4
    └── LICENSE-canvas-confetti.txt
```

## 想改点什么

- **改祝福文案、标题、分享元信息**：编辑 `index.html`。
- **改签文、烟花、分享逻辑**：编辑 `main.js` 顶部的 `SHARE_URL`、`SHARE_TEXT` 和 `FORTUNES`（8 条签文）。`FORTUNES` 中每条签文为两行四字、一句签注、一个四字落款。
- **改配色、字号、间距**：编辑 `styles.css` 顶部的 `:root` 变量与对应小节。
- **改海报 / 分享封面 / 图标**：编辑 `scripts/` 中的 HTML 源稿，然后按对应尺寸导出并覆盖 `assets/` 中的成品（海报 1080×1440，封面 1200×630，图标 256×256 后缩至 180×180 / 64×64）。项目不附带构建依赖，任何能渲染本地页面的无头浏览器均可导出。
- **新增了中文文案**：重新抓取字体子集，避免新字回退到系统字体：

  ```bash
  python3 scripts/fetch-fonts.py
  ```

  该脚本使用 Google Fonts 的 `text=` 子集接口，仅保留页面实际用到的字符，需要联网。
- **换一个域名或仓库名部署**：需要同步修改 `index.html` 里的 `canonical`、`og:url`、`og:image`、`twitter:image`，`main.js` 里的 `SHARE_URL` / `SHARE_TEXT`，以及 `scripts/poster.html` 里二维码指向的地址；重新生成 `assets/qr.png` 与 `assets/poster.jpg` 后提交。

## 部署到 GitHub Pages

1. 新建一个公开仓库（例如 `happy-2027`），把本目录推到 `main` 分支。
2. 仓库 **Settings → Pages → Build and deployment**：Source 选 `Deploy from a branch`，Branch 选 `main`、目录选 `/ (root)`，保存。
3. 等待 Pages 构建完成，访问 `https://<你的用户名>.github.io/happy-2027/`。

仓库内的 `.nojekyll` 会让 Pages 原样提供静态文件；不需要 Actions、不需要安装依赖。

## 技术与素材说明

- 页面结构、样式与交互为原生 HTML / CSS / JavaScript，没有前端框架与运行时第三方请求。
- 烟花为手写 Canvas 2D 绘制（暖金调色板、粒子拖尾与淡出），不依赖额外烟花库；金箔纸屑使用 [canvas-confetti](https://github.com/catdad/canvas-confetti) 1.9.4（ISC 许可，授权文本见 `vendor/`）。
- 字体均为 SIL Open Font License 1.1 授权，自托管为仅含页面所需字符的 WOFF2 子集：
  - Noto Serif SC（正文与祝词）— 授权文本：`assets/fonts/licenses/OFL-NotoSerifSC.txt`
  - Ma Shan Zheng（书法标题）— 授权文本：`assets/fonts/licenses/OFL-MaShanZheng.txt`
  - Bodoni Moda（「2027」数字）— 授权文本：`assets/fonts/licenses/OFL-BodoniModa.txt`
- 团花、纸纹、印章、海报、图标与二维码均为本项目的原创设计/程序生成素材，未使用图库图片。
- 二维码已用 ZXing-C++ 从 `assets/qr.png` 和 `assets/poster.jpg` 两处解码验证，内容为 <https://528s.github.io/happy-2027/>。

---

二〇二七，新岁序开。愿你所求皆如愿，所行化坦途。

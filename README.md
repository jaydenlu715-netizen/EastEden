# Lu Zhengxuan / Jayden Parker / Fever36

## Cloudflare Pages

Production branch `main` · Root `/` · Build `pnpm build` · Output `dist`

使用 Node.js 24。Cloudflare Pages 的构建变量 PNPM_VERSION 设为 11.25.0，与 package.json 一致。安装依赖可用 `pnpm install --frozen-lockfile`。本地开发运行 `pnpm dev`，打包后可用 `pnpm preview` 查看。部署仅使用 dist 目录。

首版素材来自 easteden.art 已发布的第 5 版，仓库保留网页尺寸的图片和作品集，原始导出文件另存。上传更新时保持图片地址与 src/works.json 一致。作品页的链接使用 URL 片段，切换域名后可继续使用原有链接。

## 顶部导航与背景

EASTEDEN.COM 返回顶部。点击顶部的 Photography、Graffiti、Design、Drawing、LofiVideos 或 Prose 会直接进入系列目录，分别对应 Photography、Graffiti、Graphic Design、Painting、LofiVideos 或 Prose & Sketches。直接滚动到第二屏时初始选择为 Photography。分类和映射在 src/series.js 与 src/main.jsx 中修改。窄屏上会为六个链接重新分行。

首页使用蓝色渐变（最深 #293BFA、中间 #3041FA、最浅 #3748FB），页脚保持黑色。src/style.css 中的 --blue、--deep、--pale 控制主色。首屏的云从右向左飘动。第二屏的 src/waves.js 绘制低视角海岸，水平线附近字符小而密，近处的浪头和泡沫字符更大。浪花会冲上沙滩再退回。画面移出屏幕时暂停绘制，开启减少动态效果后显示静帧。

## 字体和排版

站名 EASTEDEN.COM 和第三屏的 Publications 和第四屏的 Random Works 标题使用 NB 55AG。Random Works 字号为普通区块标题的两倍，窄屏可分行显示。首屏分类导航和居中介绍使用 Helvetica Neue Light（字重 300），左右两角的 36、40 保留 YUMEXHA。其余区域使用 Helvetica Neue Light、Regular 和 Bold。

src/fonts.css 内嵌字体。公开网页使用授权范围需由站主核实。

## 查看作品

当前照片库有 697 条作品记录，分为 Photography 367 张、Graffiti 185 张、Graphic Design 64 张、Painting 81 张，共 57 个系列。LofiVideos 和 Prose & Sketches 仍使用演示内容。Random Works 仅从已导入的作品中随机抽取。

清单在 src/works.json，缩略图和大图分别在 public/gallery/thumb 和 public/gallery/large。各大分类下独立的 cover 文件只用于类别预览。系列中以 cover_ 开头的作品保留在原来的顺序，自动成为目录封面，显示标题时去掉前缀。没有标记时使用系列首图。

## 进入系列和看图

系列目录使用纯黑底，白色表示离屏幕中心最近的一行。滚动、触屏或方向键切换焦点。点击任意一列文字、中央图片或在浏览区按 Enter 均可进入网格。每个演示类别有 24 个示例项目，像参考页一样排两轮。真实系列只排一轮。网格保留原始比例，50% 到 150% 五档切换每行张数。点击单图、左右滑动、左右方向键、Esc 分别用于放大、切换和退出。

src/DualWaveAnimation.js 和 src/explorer.css 采用 Valentin Descombes 为 Codrops 编写的 MIT 源码，原始地址为 https://github.com/ValentinDBS/codrops-tutorial-text-animation 。两列使用 Helvetica Neue，保留原版的 12 和 1 波形参数、GSAP 横向位移缓动、图片定位和焦点逻辑。目录是独立的滚动区域。桌面使用 GSAP ScrollTrigger 配合 1.5 秒的平滑跟随，触屏和窄屏使用原生滚动，末尾保留半屏以便最后一组图文停在中间。手机图片边缘淡出以保留文字可读性。网格动效参考 https://tympanus.net/Tutorials/GridLayoutTransitions/index.html 。

src/series.js 配置临时系列、主题与封面，按类别独立切换到正式数据。预览页使用已有 Unsplash 样图，类别、系列和图像仅用于试排。LofiVideos 先展示静态帧。



## 滚动动画与书架

src/Atmosphere.jsx 用一张画布串联云、海岸和仰视鸟群。三个场景分别由 src/clouds.js、src/waves.js、src/flock.js 输出字符坐标，过渡期间按滚动进度匹配和移动字符。开启系统减少动态效果时显示静帧。

第三屏 #publications 从 public/books 读取按 PDF 原始页序导出的 WebP。第一张和最后一张是单页封面与封底，中间每张为完整跨页。书目、页数、封面尺寸和跨页宽高比在 src/Publications.jsx。src/Volume.jsx 管理书的转动和手势，src/turn.js 绘制翻动的弯曲纸页。点击封面打开第一组跨页，按左右方向键或横向滑动翻页，点击书页缩放，放大后拖动浏览。Esc 先退出缩放，再合上书。

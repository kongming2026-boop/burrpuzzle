# 榫卯孔明锁 · 闯关版（源码包）

一个单文件、纯前端的 3D 榫卯/孔明锁拆解闯关游戏。基于 three.js，全部逻辑内嵌在一个 HTML 里，双击即可运行，无需服务器、无需联网。

## 一、成品与运行

- `BurrPuzzle.html`：可直接双击运行的成品（构建产物）。
- `dist/`：手机安装用的 PWA 版（构建产物），放到 https 网站上后，手机浏览器「添加到主屏幕」就像 App 一样全屏打开、断网也能玩。见「七、手机安装（PWA）」。

用浏览器打开 HTML 即可玩。手机端可用浏览器直接打开（竖屏、横屏都有专门的布局）。

在线版：<https://kongming2026-boop.github.io/burrpuzzle/>。源码在 GitHub 仓库 `kongming2026-boop/burrpuzzle`，每次提交后自动构建、发布，见「八、GitHub 仓库与自动部署」。

## 二、目录结构

```
BurrPuzzle/
├─ .github/workflows/pages.yml  # GitHub 自动构建、发布网站的配置（见「八」）
├─ .gitignore                   # 不放进仓库的文件：下面三个
├─ construct.py                 # Python 一键构建脚本
├─ construct.js                 # Node 一键构建脚本
├─ README.md                    # 本说明
├─ BurrPuzzle.html              # 构建产物（成品）            —— 不进仓库
├─ dist/                        # 构建产物：PWA 版，即网站内容 —— 不进仓库
│  ├─ index.html                #   与 BurrPuzzle.html 内容相同
│  ├─ manifest.webmanifest      #   App 名称、图标、全屏方式
│  ├─ sw.js                     #   离线缓存（缓存名里带内容哈希）
│  └─ icons/                    #   图标
├─ 旧版/                        # 修改前的备份                —— 不进仓库
├─ tools/
│  └─ check_vox.js              # 图解锁体素关卡检查（重叠、连通、每一步的路径），见「四」
└─ src/
   ├─ template.html             # HTML 骨架 + CSS + 共享 three.js 场景/引擎
   ├─ vendor/
   │  └─ three.min.js           # three.js 库（r128 UMD 压缩版，末尾附 OrbitControls）
   ├─ modules/
   │  ├─ mod_classic.js         # 模块 A：经典孔明锁（4 关）
   │  ├─ mod_joinery.js         # 模块 B：榫卯结构（8 关）
   │  ├─ mod_knot.js            # 模块 C：榫卯锁（4 关）
   │  ├─ mod_gallery.js         # 模块 D：图解锁（14 关）
   │  └─ mod_controller.js      # 控制器：Tab 切换、关卡选择、评星、存档、手机取景
   └─ pwa/
      ├─ manifest.webmanifest   # 复制到 dist/
      ├─ sw.js                  # 复制到 dist/，构建时填入内容哈希
      ├─ icons/                 # 图标（已生成好）
      └─ make_icons.js          # 图标生成脚本，只有改图标样式时才运行：node src/pwa/make_icons.js
```

## 三、如何修改并重新构建

1. 用文本编辑器修改 `src/` 下对应文件。
2. 运行构建脚本（二选一）：
   ```bash
   python3 construct.py
   # 或
   node construct.js
   ```
3. 生成的 `BurrPuzzle.html` 就是新的成品（覆盖旧文件），直接用浏览器打开验证。同时会更新 `dist/`（PWA 版）。
4. 验证好后把改过的源码传到 GitHub，网站自动更新（见「八」）。`dist/` 不用传。

> 原理：`template.html` 里有 6 个占位符——`__THREE_LIB__`、`/*__CLASSIC__*/`、`/*__JOINERY__*/`、`/*__KNOT__*/`、`/*__GALLERY__*/`、`/*__CONTROLLER__*/`。构建脚本把库和各模块原样填进去。**改代码只改 `src/`，不要直接改成品 HTML**，否则下次构建会被覆盖。

## 四、各模块怎么改

### 增加/修改一个关卡
每个模块里都是一个关卡数组（经典 `CLASSIC`、榫卯 `J`、榫卯锁 `KNOT`、图解锁 `G`）。步骤式关卡（后三类）大致长这样：

```js
{
  name:'关卡名',
  star:2,                 // 难度星级 1~5，用于由易到难排序
  cam:8.4,                // 可选：镜头距离（不写就用该分类的默认值）
  desc:'关卡说明',
  build(root){            // 用 box()/extrude()/sbar() 等拼出木件，加到 root 上
    ...
    return {
      steps:[ ex('A',[dx,dy,dz],'抽出说明','提示'), ... ],   // 拆解步骤
      demo:{part:'A', shake:[1,0,0], until:1, msg:'错误演示的说明'}  // 可选
    };
  }
}
```

- 木件：每块木件的 `userData.key`（如 `'A'`）就是部件名。图解锁在 `mod_gallery.js` 里用 `box(...)`/`put(...)`/`sbar(...)` 等辅助函数拼出外形。
- `steps`：拆解动画序列，`ex(part, d, label, note)` 表示把某部件沿方向 `d` 移出；部件旋转用 `{part:'F', rot:[rx,ry,rz], label, note}`，绕部件自身原点、按整体坐标轴旋转（如竖柱原地转 90° 写 `rot:[0,Math.PI/2,0]`）；整体水平旋转用 `{part:'ROOT', rot:[0,Math.PI,0]}`（只用 `rot[1]`，玩家点锁上任意部件即执行）。
- `demo`：「错误演示」晃动 `part` 并显示 `msg`。`until` 是完成几步后演示失效（比如锁定件拔出后，"还插着"就不成立了），默认 1；失效后按钮变灰。
- 加完关卡后，进度/评星/解锁由控制器自动接管，无需手动改。星级按关卡 `name` 记录，插入新关卡、排序变化都不会错位；**改关卡名会丢掉该关的记录**，要保住记录就给它加 `id:'旧名'`。

### 改外观 / 配色 / 布局
`src/template.html` 的 `<style>` 部分。四个分类 Tab 的主题色变量为 `--tab1`~`--tab4`。

手机布局有两种：竖屏（宽 ≤720）面板在底部；横拿手机（横屏且高 ≤500）面板在左侧，内容多时在面板内滚动。`mod_controller.js` 的 `fitView()` 会把模型挪到面板和顶部 Tab 以外区域的中央，区域太小时把镜头拉远（雾的距离、最远缩放距离一起放大），转屏时保留玩家当前的缩放；桌面布局不调整。**这两个布局条件在 CSS 的 `@media` 和 `fitView()` 里各写了一份，改一边时另一边一起改。**

### 改玩法逻辑（评星、解锁、存档）
`src/modules/mod_controller.js`（评星、存档、解锁的函数在 `src/template.html` 的「闯关进度系统」）。

- 评星：辅助（经典锁「求解提示」、「错误演示」、「拆解一步」）0 次 3 星、1~2 次 2 星、3 次以上 1 星；点错超过 `MISS_FREE`（2）次再扣 1 星，最少 1 星。点错指：步骤式关卡点了现在不能拆的部件；经典锁点了被挡住的木条（木条会滑到接触点再弹回）。
- 点击时会跳过已经拆出的部件，选中它后面还在锁里的部件。
- 存档键为 `kongming_fusion_progress_v2`，存在 `localStorage`，内容是 `{starsMap:{分类:{关卡id:星数}}, last:{tab, id}}`（`last` 是上次玩的关卡，下次打开时从那里开始）；解锁不单独存，按「已通关的最靠后一关的下一关为止」计算。旧版存档 `kongming_fusion_progress_v1`（按序号记录）在第一次打开时自动换算过来。

### 图解锁的造型辅助函数
都在 `mod_gallery.js` 顶部：`sbar`、`put`、`ex`、`petalShape`、`sphereLobe`、`heartHalfShape` 等。方向常量用 `VU/VD/VL/VR/VF/VB`（避免与经典锁的全局 `U` 冲突）。

### 图解锁的体素木件
照教程重做的关卡（目前是「六柱五星锁」）用格子拼木件，木件之间不重叠，缺口是真实咬合的：

- 一格边长 `VOX`；格 `(x,y,z)` 占 `[x,x+1]×[y,y+1]×[z,z+1]`。
- `barCells(axis, rows)`：沿 `axis` 的 8 格木条。`rows` 的键是另外两个轴的坐标（x 轴木条写 `'y,z'`，y 轴 `'x,z'`，z 轴 `'x,y'`），值是 8 个字符，从坐标 −4 到 3，`#` 有木头、`.` 是缺口。
- `voxPart(key, cells, 材质)`：把格子合并成长方体，返回部件。
- `vex(part, 方向, 格数, 说明, 提示)`：按整格移动的一步，方向用 `XP/XN/YP/YN/ZP/ZN`（+z 是「向前」）。
- 改了格子或步骤后运行 `node tools/check_vox.js`：检查重叠、每个木件是否连成一体、开局哪些木件能动、每一步的路径会不会碰到别的木件（包括已经取出、摆在旁边的）。有问题会列出来，退出码为 1。
- 六柱五星锁的缺口是用搜索定出来的：要求木件不重叠、各自连成一体、开局只有 E 柱能动，拆解顺序贴近教程装配顺序（A B C F D E）的倒序。教程第 7 步「F 柱旋转 90°」没有做：F 两端压在 C 上，方木条一转棱角就扫进 C 里，实物靠圆角和间隙才转得动。

## 五、已知边界（重要）

- **成人类别定位**：本游戏定位为**成人益智/解压**类休闲拆解游戏，界面与文案偏成人审美，并非面向低龄儿童的早教产品。若目标平台有年龄分级要求，请按成人益智工具类提交。
- **外形为"形似还原"而非毫米级复刻**：模块 D 的 14 款图解锁，是依据所提供教程图片做的**外形与拆解步骤的形似还原**（「六柱五星锁」已改成体素木件、真实咬合，见「四、图解锁的体素木件」；其余 13 款还是旧做法，木件之间有互相穿插的地方）。整体轮廓、拼装关系、拆解顺序贴近图片，但内部榫槽的精确毫米尺寸、公差并未 1:1 建模——纯代码建模无法还原实物公差。若接手方有原始 CAD/图纸，可按图纸把 `parts` 里的尺寸数值替换为精确值。
- 三大经典/榫卯模块为体素占位 + 碰撞 + DFS 求解，点击木条即可抽出；步骤式模块（榫卯结构/榫卯锁/图解锁）按预置 `steps` 逐步拆解。

## 六、技术备忘

- 单文件 HTML，three.js 内嵌，无外部依赖。
- 拆解引擎：`sSteps` + `stateAt(n)` + `animateStep()`，支持部件平移、旋转及整体 `ROOT` 旋转。
- 按需渲染：画面没变化时不重画；只转视角时沿用上一次的阴影。动画期间（`busy=true`）自动连续重画。**新增移动、显示、隐藏部件的代码时，要么放在 `busy` 期间做，要么调用 `markSceneDirty()`**，否则画面不会更新。
- 换关时 `clearRoot()` 会释放几何体和关卡里临时 `new` 的材质；`mat()` 建的共用材质和木纹贴图不释放。
- 触摸设备（`pointer: coarse`）降一档画质：像素比最高 1.5、阴影贴图 1024。
- 触屏细节：3D 画布 `touch-action:none`（手势只用于旋转/缩放，不会滚动或放大页面）；其他地方 `touch-action:manipulation`（双击不放大页面）；双指缩放的过程中不判定点击（否则不动的那根手指抬起会误拆部件）；悬停效果只在有鼠标的设备上生效；页面高度用 `100dvh`，手机浏览器的工具栏不会挡住底部面板。
- 游戏化：难度星级、由易到难排序、逐关解锁、三星评价、`localStorage` 存档。
- Python 和 Node 两个构建脚本的输出（`BurrPuzzle.html` 和 `dist/` 全部文件）逐字节相同。

## 七、手机安装（PWA）

1. 运行构建脚本，得到 `dist/`。
2. 把 `dist/` 的内容放到一个 **https** 的静态网站上（放在子目录里也行）。必须是 https，浏览器才允许离线缓存和安装。现在用的是 GitHub Pages，由 GitHub 自动构建、发布，见「八」。
   - 不要用 Cloudflare 的 `*.workers.dev` 地址：在中国大陆网络下被 DNS 污染，打不开（2026-12-18 实测）。`*.pages.dev` 没有测过。
3. 手机打开这个网址：
   - 安卓 Chrome：菜单 →「添加到主屏幕」或「安装应用」。
   - iPhone Safari：分享按钮 →「添加到主屏幕」。
4. 之后从主屏幕图标打开：全屏、没有地址栏，断网也能玩。

- 更新：改代码 → 提交到 GitHub → 自动重新构建、发布。玩家打开游戏时浏览器在后台下载新版本，**下一次打开**就是新版本（`sw.js` 的缓存名里带着 `dist/` 内容的哈希，内容一变就会更新）。
- 存档：仍是 `localStorage`，跟着网址走。换网址等于新存档；iPhone 上主屏幕 App 和 Safari 里的存档互相独立。
- 局域网 `http://电脑IP:8000/` 打开 `dist/` 能玩，但不是 https，不能离线、不能安装成 App。
- 直接双击打开 `BurrPuzzle.html`（file://）照常能玩；`<head>` 里的 manifest、图标链接这时找不到文件，只在开发者控制台留一条报错，不影响游戏。
- 改图标：改 `src/pwa/make_icons.js` 后运行 `node src/pwa/make_icons.js`，再重新构建。

## 八、GitHub 仓库与自动部署

- 仓库：`github.com/kongming2026-boop/burrpuzzle`（公开）。网站：<https://kongming2026-boop.github.io/burrpuzzle/>。
- 仓库里放：`src/`、`tools/`、`construct.js`、`construct.py`、`README.md`、`.gitignore`、`.github/`。不放 `BurrPuzzle.html`、`dist/`、`旧版/`。
- 自动部署：每次往 `main` 提交（网页上传、在线编辑、git push 都算），`.github/workflows/pages.yml` 会在 GitHub 上先运行 `node tools/check_vox.js` 检查图解锁关卡，再运行 `node construct.js`，把生成的 `dist/` 发布成网站，约 1～2 分钟。检查不通过就不发布。
  - 进度在仓库的 **Actions** 标签：绿色 ✓ 是已发布；红色 ✗ 是失败，点进去看日志，网站保持上一个版本。
  - 前提是 **Settings → Pages → Source** 选「GitHub Actions」。
  - 也可以在 Actions 里选这个流程，点 **Run workflow** 手动重新发布。

### 改代码的方式

1. **任何设备的浏览器（不用装任何东西）**：在仓库首页按 `.` 键，打开在线编辑器（github.dev）→ 改文件 → 左侧「源代码管理」图标里填一句说明 → 提交。只改一个文件时，也可以打开那个文件点铅笔图标，改完点 **Commit changes**。
2. **这台电脑上改**：改 `src/` → `node construct.js` → 双击 `BurrPuzzle.html` 试玩 → 仓库首页 **Add file → Upload files**，把改过的东西拖进去 → **Commit changes**。
   - 拖整个 `src` 文件夹最省事：路径会保持不变，没改的文件不会产生变化。改了 `construct.js`、`README.md` 等就一起拖。
   - 在首页拖单个文件会放到仓库最外层，要先进到对应的文件夹（如 `src/modules`）再上传。
3. **用 git**：`git clone https://github.com/kongming2026-boop/burrpuzzle.git`，改完 `git commit` 再 `git push`。

### 注意

- **两边同步**：在线改过之后，再在这台电脑上改之前，先把最新代码拿回来（仓库首页 **Code → Download ZIP**，解压后覆盖本地的 `src/` 等；用 git 的话是 `git pull`）。否则把本地的旧文件传上去，会把在线的修改覆盖掉。
- **删除文件**：上传不会删掉仓库里的旧文件。要删就在仓库里打开该文件 → 右上角 **⋯** → **Delete file**。
- 本地构建出来的 `dist/` 只用来在本机测试，不用上传。
- 构建环境：Node 22（见 `pages.yml`）。`construct.js` 只用 Node 自带的模块，不需要 `npm install`。

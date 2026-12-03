# LiveScene

[English](README.md) · 简体中文

LiveScene 是一个面向编程代理的实时 3D 场景制作技能，适用于可自由探索的微缩景观、河畔小镇和建筑地标。**Blender** 负责建筑、植被、地形和水体制作。**Three.js** 负责浏览器内的场景搭建、交互、光影和动画播放。成品可打包为单个离线 HTML 文件。

## 风眠镇 · Windvale

沿着树荫下的面包店走向江岸，可以看到绿窗住宅和山顶城堡。两张图均截自最终版交互场景。

![《风眠镇》默认视角，树荫下的街巷、阳光照亮的江岸与远处的城堡](docs/windvale.png)

![左侧为绿窗住宅的凸窗和石拱门近景，右侧为山顶城堡与门楼近景](docs/windvale-details.jpg)

## 制作流程

1. **先确定路线和视线。** 用白模确定默认视角和最近的观察点。用前景枝条或墙体框住街巷，以地形组织通行路线，让远处的山脊和屋顶在镜头移动时显出前后关系。
2. **在 Blender 制作最终资产。** 建出门窗进深、凸窗侧面、有厚度的屋檐和桥拱，以及分层枝叶。让挡墙、台阶和坡道接上实际地形。在 Blender 制作河流、波纹、瀑布、泡沫和落水池，导出浏览器需要的几何体与烘焙运动数据，并保留可编辑的 `.blend` 工程。
3. **用 Three.js 搭场景和布光。** 加载资产，负责旋转观察、视角预设和漫游，按镜头管理实例、细节层级和阴影范围。用 Blender 导出的波场同步船体起伏和接触涟漪，再实时计算倒影、水下光线吸收与水面高光。
4. **在交付成品中检查进深与运动。** 按场景选取默认全景、建筑斜视或檐下近景、地标接近视角和贴水视角。检查建筑是否落地、拱洞是否有真实纵深，再完整播放漫游，看前后层次和光影如何变化。交付离线网页时，在断网状态打开实际 HTML 验收。

## 如何使用本技能

```sh
git clone https://github.com/moonlight-wanderer-0406/LiveScene.git
cd LiveScene
```

打开仓库目录并调用 `$live-scene` 或 `/live-scene`，可以尝试以下提示词：

> 使用 $live-scene 构建《潮间花屋》示例，告诉我在哪里打开离线网页，以及怎样拉近镜头查看门廊灯的护笼和外墙上的旧漆。

> 使用 $live-scene 制作一个可自由探索的河畔小镇。用 Blender 建模有进深的石拱桥、依坡而建的房屋、层叠的树冠和汇入河流的瀑布。用 Three.js 布置午后侧光，做一条从树荫街巷走向开阔江岸的慢速漫游。交付离线网页和可编辑的 Blender 工程。

要在其他项目中使用，将整个 `.agents/skills/live-scene/` 文件夹复制到目标项目的 `.agents/skills/` 目录下；若想全局可用，复制到 `~/.agents/skills/` 即可。复制时请保留 [SKILL.md](.agents/skills/live-scene/SKILL.md) 旁的 `references/`、`scripts/` 与 `assets/`。

## 构建自带示例《潮间花屋》

**《潮间花屋》**（Tidal Nursery）演示旋转观察、单文件打包、浮台与波浪同步，以及视频导出。这个示例的海浪由浏览器实时生成。制作新场景时，按照水体指南在 Blender 制作水体并导出运动数据。 [水体与光影指南](.agents/skills/live-scene/references/water-and-light.md)

![《潮间花屋》的三个渲染镜头，依次展示海上浮台、斑驳的木屋外墙和映着夕阳的水面](docs/tidal-nursery.jpg)

在仓库根目录运行以下命令。需要 Node.js 18 或更高版本及 npm，首次安装依赖需联网。

```sh
cd .agents/skills/live-scene
npm --prefix assets/tidal-nursery ci
npm --prefix assets/tidal-nursery run build
```

用支持 WebGL 2 的浏览器直接打开 `assets/tidal-nursery/dist/index.html`（所有贴图、模型与运行时均已内嵌，支持断网打开与单文件分享）。拖动旋转镜头，滚轮或双指缩放；在视角菜单选择 **外墙近景** 查看门廊灯护笼与斑驳漆板，调节 **波高** 与 **潮位** 观察浮台与倒影联动。

## 导出关键帧、视频与 Blender 五金配件

以下命令均在 `.agents/skills/live-scene` 目录执行。

| 产物 | 所需工具 | 输出内容 |
| --- | --- | --- |
| 离线验收图 | Python、Playwright 和 Chromium | 随附镜头序列的第 2、7、12 秒 PNG 截图 |
| MP4 视频 | 上述工具 + PATH 中的 FFmpeg / ffprobe | 15 秒视频（预览 `960 × 540 / 15 fps`，成片 `1920 × 1080 / 30 fps`） |
| 可编辑 Blender 五金 | PATH 中的 Blender（已在 5.2.2 LTS 验证） | 门灯护笼、铰链、排水槽和落水管的 `fittings.blend` 与 `fittings.glb` |

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/capture.py proof --scene assets/tidal-nursery/dist/index.html --out review/proof
python scripts/capture.py final --scene assets/tidal-nursery/dist/index.html --out review/final
blender --background --factory-startup --python-exit-code 1 --python scripts/build_fittings.py -- --out review/fittings
```

## 技能与参考文档

- 核心流程、工具分工与验收视角。 [SKILL.md](.agents/skills/live-scene/SKILL.md)
- 门窗进深、屋檐、建筑与地形衔接、材质做旧、树木结构和 GLB 导出。 [Blender 建模指南](.agents/skills/live-scene/references/blender-assets-and-foliage.md)
- Blender 水体制作与烘焙、波场采样、倒影和 Three.js 布光。 [水体与光影指南](.agents/skills/live-scene/references/water-and-light.md)
- 构建命令、Blender 检查、同机位对比、完整漫游验收和视频导出。 [制作指南](.agents/skills/live-scene/references/production.md)
- 内置小屋与运行时代码。 [house.js](.agents/skills/live-scene/assets/tidal-nursery/house.js) · [scene.js](.agents/skills/live-scene/assets/tidal-nursery/scene.js)

## 许可证

LiveScene 采用 [MIT 许可证](LICENSE)。第三方依赖保留各自的许可证。

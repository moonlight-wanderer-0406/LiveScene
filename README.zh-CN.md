# LiveScene（中文说明与技能结构注释）

[English](README.md) · 简体中文

LiveScene 是一个面向 AI Agent（Codex / Antigravity 等）的实时交互式 3D 场景构建技能，结合 **Three.js** 与 **Blender 5.2+** 打造高细节、可离线分享的单文件 WebGL 3D 微缩景观。仓库既包含自带的可编辑海面浮台示例 **《潮间花屋》（Tidal Nursery）**，也完整沉淀了高写实古建筑、做旧 PBR 材质与手绘贴纸、纯 3D 立体植被（如樱花林）、光学波浪涟漪水面与黄昏大气的工业级制作规范。

![《潮间花屋》的三个渲染镜头，依次展示海上浮台、斑驳的木屋外墙和映着夕阳的水面](docs/tidal-nursery.jpg)

## 技能核心升级亮点（中文注释导览）

除本中文说明外，技能主体与参考文档均以英文编写以保证模型指令遵循精度。以下是各模块的核心能力说明：

1. **Blender 5.x 英雄级建筑建模与资产管线**（见 [blender-assets-and-foliage.md](.agents/skills/live-scene/references/blender-assets-and-foliage.md)）
   - 仅用 Three.js 基础几何体做前期构图与视线白模；一旦涉及反翘曲面屋顶、实体 3D 瓦垄与轩丸瓦、檐下垂木与斗栱、扇坡石垣与算木积角石、铜雨樋、灯笼、旗帜或复杂植被，立即转由无头 **Blender 5.2+ (`bpy` / `bmesh`)** 建模。
   - 严格统一坐标系（Blender `Z-up`、正面 `-Y` → glTF / Three.js `Y-up`、正面 `+Z`），静态建筑按材质合批（每个材质 1 个网格对象，10 万+ 面仅占十余个 Draw Call），保留打包贴图的可编辑 `.blend` 工程，并以 WebP 内嵌 `.glb` 格式直出离线网页。
   - 若环境中安装了 `blender-*` 系列技能（如 `blender-core`、`blender-hardsurface-modeling`、`blender-pbr-materials`、`blender-texturing`、`blender-asset-qa`、`blender-export-pipelines`），会自动联动执行网格体检（`qa_check.py`）、四视角联系表检查（`review_shots.py`）与规范导出（`export_asset.py`）。

2. **表面叙事：磨损、锈迹、灰尘、雨渍与手绘贴纸**
   - 杜绝“纯色 + 均匀粗糙度”的塑料感，要求生成 1024 px 无缝 PBR 贴图组（`BaseColor` 用 sRGB；OpenGL `Y+` 法线与 `ORM` 用 Linear，其中 glTF 通道为 **R = AO、G = 粗糙度、B = 金属度**）。
   - 用物理成因驱动细节：檐下雨渍与墙面龟裂剥落露土、瓦垄高光与凹槽落尘/苔藓反差、朱漆边角磨损露木纹、木构钉孔下垂流铁锈泪痕、铁件锈蚀/铜件铜绿处金属度骤降至 `0.0` 而磨亮拉环保持高金属光泽。
   - 扁额、家纹徽章、布旗与提灯使用独立手绘贴图，在木板缝隙处自然打断漆面，实体凸出墙面 8–20 mm 杜绝 Z-fighting 闪烁，并在导出前逐张目检生成的 PNG（防止数学公式 `NaN` 引发 1 像素条纹）。

3. **真实 3D 立体植被（杜绝“大片贴纸感”与“粉色气球穿模”）**
   - 明确禁止仅靠大面积交叉透明片，也禁止在透明片内部塞入低模不透明球体（近看会暴露生硬球面与锯齿穿插）。
   - 改为 Catmull-Rom 多级自然弯曲枝干（根张 → 主干 → 主枝 → 侧枝 → 细梢）+ **真实 3D 微翘花朵/叶片几何体**（如每朵 5 片 3D 独立微翘花瓣 + 3D 花蕾），配合 `256 × 256` 单片花瓣心形缺口与花脉轮廓蒙版、逐顶点花蕊到瓣尖渐变、55% 花瓣曲率 + 45% 冠心外向混合自定义法线，并叠加 GPU 微风摇曳与夕阳逆光透光次表面散射（SSS）。
   - **关键防坑规则**：Blender `DITHERED` 透明导出到 glTF 后会被 Three.js 设为 `depthWrite = false` 导致中远景树冠“消失”，因此技能强制要求在 Three.js 加载后显式设置 `transparent = false`、`depthWrite = true` 与 `alphaTest`。

4. **真实波浪涟漪水面与黄昏大气光影**（见 [water-and-light.md](.agents/skills/live-scene/references/water-and-light.md)）
   - 保留原版海上浮台四点浮力采样规范，同时扩展静止/护城河水面光学方案：`160 × 160` 高密网格多向余摆线 3D 波浪、6 组距离淡化微风法线、基于解析距离场的 **Beer-Lambert 深度吸收与浅水焦散**、贴合石垣与桥墩的拍岸波纹，以及**单次解析梯度计算（非 4 次有限差分循环）的落花/雨滴同心圆扩散涟漪**。
   - 黄昏布光统一落日方向（驱动太阳圆盘、逆光晚霞云、长角度暖金主光、水面金波高光带与花瓣逆光透光），搭配带山谷雾霭渐变的远山剪影环、随天色动态刷新的 `PMREM` 环境反射以及静态阴影缓存（`shadowMap.autoUpdate = false`）。

5. **离线多角度 + 微距视觉验收门禁**（见 [production.md](.agents/skills/live-scene/references/production.md)）
   - 任何场景交付前必须在断网状态（Playwright `offline=True`）下实现 **0 控制台报错**，并强制截屏目检六大视角：**主视角全景、水岸倒影、外墙五金近景、360° 航拍俯瞰、背面检查、植被/道具微距特写**。

## 如何使用本技能

```sh
git clone https://github.com/moonlight-wanderer-0406/LiveScene.git
cd LiveScene
```

打开仓库目录并调用 `$live-scene` 或 `/live-scene`，可以尝试以下提示词：

> 使用 $live-scene 构建《潮间花屋》示例，告诉我在哪里打开离线网页，以及怎样拉近镜头查看门廊灯的护笼和外墙上的旧漆。

> 使用 $live-scene 帮我构建一个被许多樱花树环绕包围的日本传统建筑天守阁，使用 Blender 制作高精建筑做旧材质与 3D 立体樱花瓣，配合黄昏晚霞和带波浪涟漪倒影的护城河。

要在其他项目中使用，将整个 `.agents/skills/live-scene/` 文件夹复制到目标项目的 `.agents/skills/` 目录下；若想全局可用，复制到 `~/.agents/skills/` 即可。复制时请保留 [SKILL.md](.agents/skills/live-scene/SKILL.md) 旁的 `references/`、`scripts/` 与 `assets/`。

## 构建自带示例《潮间花屋》

在仓库根目录运行以下命令（需 Node.js 18+ 及 npm，首次安装依赖需联网）：

```sh
cd .agents/skills/live-scene
npm --prefix assets/tidal-nursery ci
npm --prefix assets/tidal-nursery run build
```

用支持 WebGL 2 的浏览器直接打开 `assets/tidal-nursery/dist/index.html`（所有贴图、模型与运行时均已内嵌，支持断网打开与单文件分享）。拖动旋转镜头，滚轮或双指缩放；在视角菜单选择 **外墙近景** 查看门廊灯护笼与斑驳漆板，调节 **波高** 与 **潮位** 观察浮台与倒影联动。

## 导出关键帧、视频与 Blender 五金配件

以下命令均在 `.agents/skills/live-scene` 目录执行：

| 产物 | 所需工具 | 输出内容 |
| --- | --- | --- |
| 离线验收图 / 关键帧 | Python、Playwright 和 Chromium | 第 2、7、12 秒关键帧 PNG，或 6 视角含微距的离线 QA 截屏 |
| MP4 视频 | 上述工具 + PATH 中的 FFmpeg / ffprobe | 15 秒视频（预览 `960 × 540 / 15 fps`，成片 `1920 × 1080 / 30 fps`） |
| 可编辑 Blender 资产 | PATH 中的 Blender（已在 5.2.2 LTS 验证） | 打包贴图的 `.blend` 源文件与 WebP 内嵌 `.glb` 模型 |

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/capture.py proof --scene assets/tidal-nursery/dist/index.html --out review/proof
python scripts/capture.py final --scene assets/tidal-nursery/dist/index.html --out review/final
blender --background --factory-startup --python-exit-code 1 --python scripts/build_fittings.py -- --out review/fittings
```

## 文件结构与英文参考文档索引

- 技能主入口与核心规范：[SKILL.md](.agents/skills/live-scene/SKILL.md)（English）
- Blender 高精建模、PBR 做旧/手绘贴纸、真 3D 植被与性能优化：[blender-assets-and-foliage.md](.agents/skills/live-scene/references/blender-assets-and-foliage.md)（English）
- 浮力同步、水体深度吸收、多尺波浪涟漪与黄昏布光：[water-and-light.md](.agents/skills/live-scene/references/water-and-light.md)（English）
- 离线打包、Blender QA、六视角含微距视觉验收与录屏规范：[production.md](.agents/skills/live-scene/references/production.md)（English）
- 内置示例源码：[house.js](.agents/skills/live-scene/assets/tidal-nursery/house.js)、[scene.js](.agents/skills/live-scene/assets/tidal-nursery/scene.js)

## 许可证

LiveScene 采用 [MIT 许可证](LICENSE)。第三方依赖保留各自的许可证。

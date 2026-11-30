# LiveScene

[English](README.md) · 简体中文

LiveScene 是一个用 Three.js 制作交互式 3D 场景的 Codex 技能。仓库自带可编辑的示例 **《潮间花屋》**。把镜头拖到浮筒旁，能看到浪峰经过时甲板随之倾斜。海面和浮台共用一套波浪参数，水位变化时，小屋的倒影也会跟着移动。

![《潮间花屋》的三个渲染镜头，依次展示海上浮台、斑驳的木屋外墙和映着夕阳的水面](docs/tidal-nursery.jpg)

## 在 Codex 中使用

```sh
git clone https://github.com/moonlight-wanderer-0406/LiveScene.git
cd LiveScene
```

用 Codex 打开刚克隆的目录，输入 `$live-scene` 即可调用。可以先试这条提示词。

> 使用 $live-scene 构建《潮间花屋》示例，告诉我在哪里打开离线网页，以及怎样拉近镜头查看门廊灯的护笼和外墙上的旧漆。

要在另一个项目中使用，请把整个 `.agents/skills/live-scene/` 文件夹复制到那个项目的 `.agents/skills/` 目录。要让自己的多个项目都能调用它，可将同一文件夹复制到用户目录 `~/.agents/skills/` 下。复制时保留 [SKILL.md](.agents/skills/live-scene/SKILL.md) 旁的脚本、参考文档和素材。

## 构建互动小屋

在仓库根目录运行以下命令。需要 Node.js 18 或更高版本及 npm，首次安装依赖需要能访问 npm 软件源。

```sh
cd .agents/skills/live-scene
npm --prefix assets/tidal-nursery ci
npm --prefix assets/tidal-nursery run build
```

从技能目录找到 `assets/tidal-nursery/dist/index.html`，用支持 WebGL 2 的浏览器打开。模型、贴图和运行代码都已嵌入这个文件，可以单独分享，也可以断网打开。

拖动旋转镜头，用滚轮或双指缩放。选择 **外墙近景** 可以端详门廊灯和漆木板。调高 **波高** 可以观察浮台摇摆，打开 **海况** 并调整 **潮位** 可以观察小屋和倒影随水面一同升降。

## 导出关键帧、视频或 Blender 五金模型

以下命令继续在同一个技能目录中运行。

| 产物 | 所需工具 | 输出内容 |
| --- | --- | --- |
| 关键帧 | Python、Playwright 和 Chromium | 第 2、7、12 秒的三张 PNG |
| MP4 视频 | 上述抓帧工具，以及能在终端调用的 FFmpeg 和 ffprobe | 15 秒视频，预览版为 960 × 540、15 fps，成片为 1920 × 1080、30 fps |
| 可编辑五金模型 | 能在终端调用的 Blender，已用 5.2.2 测试 | `fittings.blend` 和 `fittings.glb`，含灯罩护笼、铰链、檐沟和落水管 |

构建网页后，可先导出三个镜头的关键帧。

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/capture.py proof --scene assets/tidal-nursery/dist/index.html --out review/proof
```

用 `preview` 或 `final` 将同一组镜头导出为视频。要加入音轨，在视频命令末尾加上 `--audio path/to/surf.wav`。要在 Blender 中编辑五金配件，请选择一个尚未包含这两个生成文件的输出目录。

```sh
python scripts/capture.py final --scene assets/tidal-nursery/dist/index.html --out review/final
blender --background --factory-startup --python-exit-code 1 --python scripts/build_fittings.py -- --out review/fittings
```

## 从哪里开始修改

- 调整小屋结构或拍摄镜头，可从[房屋几何代码](.agents/skills/live-scene/assets/tidal-nursery/house.js)和[场景与相机代码](.agents/skills/live-scene/assets/tidal-nursery/scene.js)入手。
- 调整浮台起伏，或排查倒影随镜头滑动的问题，可查看[水面、浮力与反射指南](.agents/skills/live-scene/references/water-and-light.md)。
- 抓帧预设、音轨处理和 Blender 导出细节见[制作指南](.agents/skills/live-scene/references/production.md)。

## 许可证

LiveScene 采用 [MIT 许可证](LICENSE)。第三方依赖保留各自的许可证。

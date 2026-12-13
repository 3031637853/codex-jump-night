# 接入一套随包乐队主题

已有乐队继续改版或新增一套皮肤时，先看[乐队主题改动清单](CHECKLIST.md)。里面按页面列出了样式入口、交互状态和回归测试。改背景前再看[文字界面的背景与阅读层次](READABILITY.md)，里面有灰阶练习、纹理处理和对比度的测量方法。

Jump Night 自带 [MMJ](mmj/README.md) 和 [25点，Nightcord见。](n25/theme.json)。右键输入框队徽，选择「设置 → 乐队主题」，点击或拖动右侧票根切换。桌面端把最后一次成功切换的乐队 ID 写入个人 preferences.json，下次启动直接加载该组。桌面端启动时读取各目录的 theme.json，先排 MMJ，再按 order 从小到大排列，同序按目录名排序。目录名也是保存到偏好里的 ID，发布后保持稳定。

## 从现有主题开始

1. 在 themes 下新建目录，名称以小写英文字母开头，后面可以用小写字母、数字和连字符。用 [theme.json](mmj/theme.json) 和 [theme.css](mmj/theme.css) 作模板。组名、票面、队徽、强调色按新组合填写，生日和长任务特例可省略。
2. 将 CSS 根选择器改为 `html[data-jn-band="目录名"]`，使用双引号。背景只需在这一处设置 `--jn-sky: url(@文件名.svg);`。图片路径相对于 art，样式内的 @ 引用支持 SVG、PNG、WebP。队徽由 logo 自动生成 --jn-unit。
3. 在 [art/media.json](../art/media.json) 的 themes 下用相同 ID 配置轮播和事件。MMJ 保留顶层字段。所有乐队共用 [素材库](../art/README.md)，同一张图只存一次，表情对应的语音仍由顶层 voices 绑定。若该组合需要专属操作音效，可在对应乐队的 audio 下按 tap、menu、send、notice、back 填写音频名，不带扩展名。 撕票时会按目标乐队 ID 播放 `art/audio/switch_<ID>.mp3`，例如 `switch_n25.mp3`。没有这段音频也能切换。
4. 执行 `node skin/preview.mjs`，打开仓库根目录的交互预览，右键队徽进入设置，撕票测试来回切换。桌面端需要重启启动器才能发现新目录。

## 哪些跟随乐队

| 内容 | 所在位置 |
| --- | --- |
| 背景、表面色、渐变和强调色 | theme.css 的 --jn-sky、--jn-surface、--jn-raised、--jn-text 和角色色。需要时可覆盖 --jn-glass、--jn-spectrum |
| 反光、薄雾与点阵 | --jn-art-glass、--jn-art-shafts、--jn-art-haze、--jn-art-breath |
| 侧栏、页边与标题 | --jn-art-score-soft、--jn-art-stage-left、--jn-art-stage-right、--jn-art-project-closed、--jn-art-leaf、--jn-art-spark |
| 引用和分隔线 | --jn-art-opening、--jn-art-quote、--jn-art-divider |
| 对话背景 | 共用的 data-jn-stage 给出范围与左右留白，data-jn-ambience 为可选的纹理和局部动效留出位置。底色、纹理、图案和动效都写进各自主题表，分别检查新对话与长对话 |
| 正文单图 | 单图段落按最近正文容器限宽。用 `node skin/test-message-images.mjs` 复查长条图、引用、图集和点开大图 |
| 排队后的消息 | 发送工具栏的 `--jn-queue-art` 只管排队按钮。列表的 `--jn-rail-panel` 与 `--jn-rail-rim` 分别控制底色和接缝，`--jn-rail-accent` 控制引导与焦点。抓手、编辑、滚动、窄窗和多主题切换见[检查清单](CHECKLIST.md) |
| 位置、操作、键盘焦点、点击冷却和动效节奏 | skin/style.css 和 skin/style.mjs 共用。组合特有的组件规则写在该组合的根选择器下 |

如果只选几张图，填写 art 和 pool。个人在设置中勾选的名单优先，允许跨组复用，空数组会关闭对应轮播。未提供名单时读取该组 theme.json 里的 albumFiles 和 defaultPool。未设置其中一项的主题会从对应目录挑选未被其他组声明的文件，保留用户新加的图片。

以 [25 时](n25/theme.json) 为例，defaultPool 按播放顺序列出 PNG 文件，defaultEvents 指定各个场景的默认图片，longTask 记录长任务完成时要替换的图片。个人配置 themes.n25.events 只需要写要改的场景。voiceLabels 的键是音频文件名去掉 .mp3，值按「角色 · 台词」填写。队徽右键菜单试听本组的点赞语音，设置里可以跨组选择。新增或更换素材后，运行 `node skin/test-reactions.mjs` 核对 25 时的轮播、配音和长任务切换。

## 切换和验收

启动时读取当前乐队的插画、表情、场景绑定和语音，显示图片或播放音频时再解码。切换乐队时加载目标主题的样式和素材，文档中只挂一份公共表和一份当前主题表。上一套解析结果保留一次，便于切回。离线预览把资源嵌入 HTML，文件大小和启动器的实时开销不同。

- 用同一段长对话测试切换，检查滚动位置、未发出的文字、左右栏宽度以及正在显示的表情。打开新聊天，再检查票面、生日和队徽点击。确认切回时原有轮播名单保留。
- 在 1440 和 1010 像素窗口检查点阵，拖宽侧栏让它越过窗口宽度的 38%，检查右半部分重新出现时的相位。不要给每个组合单独注册滚动或点击处理器。
- 运行 `node skin/test-n25.mjs` 检查两组实装素材、重新打开时的乐队选择和缩放后的阅读区。再运行 `node skin/test-version.mjs` 和 `python skin/test-bands.py`。前者检查实际撕票、设置与持久化，后者模拟桌面按需加载、竞争请求、资源失败和素材隔离。Python 测试需要 Playwright 和 Edge。

# 乐队主题改动清单

维护 Jump Night 的乐队主题时，从这张表定位上一版的实现。已有主题直接改对应文件，新增主题先看[接入步骤](README.md)。下表列出接入一套主题要过的界面和状态，列出某项代表需要检查，不能据此认定每项都已为每支乐队单独绘制。

## 从已有代码继续

| 要改的东西 | 从哪里接着改 |
| --- | --- |
| 名称、顺序、队徽路径、封面、应援色、默认票面和表情 | [N25 元数据](n25/theme.json) 和 [MMJ 元数据](mmj/theme.json)。目录名是持久化 ID，MMJ 保持首位 |
| 主题的配色和图案 | [N25 样式](n25/theme.css)、[MMJ 样式](mmj/theme.css)。把规则放在 html 的 data-jn-band 下，图片用 url(@n25/文件名.svg) 这类相对 art 的路径 |
| 共用控件、布局、伪元素、动画 | [skin/style.css](../skin/style.css)。下文的选择器都可以在这里或主题表中搜索。颜色写死在公共表时，抽成带原色回退的变量，让其他乐队沿用原表现 |
| 应用主题和识别控件 | [skin/style.mjs](../skin/style.mjs) 的 apply、compileTheme、prepareTheme、selectBand。查 data-jn-* 从这里追到 Codex 自带的属性。客户端改版后优先核对原生属性，避免照抄类名的随机后缀 |
| 素材、启动、设置写回 | [skin/library.mjs](../skin/library.mjs) 的 bands、sheetFor、preferences、job 和 [素材配置说明](../art/README.md)。切换成功后记住 band，重开窗口也要测，不能只看离线页 |
| 当前组以外的预览 | [skin/style.css](../skin/style.css) 搜 data-ticket-band。待切换票根在上一套主题下就已可见，按票自身的 ID 定样式。队徽、票号、封面和条码要同时就绪 |
| 预览、安装和升级 | [skin/preview.mjs](../skin/preview.mjs) 重新生成两个 HTML。桌面端由 attach.mjs 首次应用、watch.mjs 处理新窗口。新增发行文件核对 package.py 和 upgrade.mjs，迁移规则见 [AGENTS.md](https://github.com/3031637853/codex-jump-night/blob/main/AGENTS.md) |

## 主窗口和阅读

| 入口 | 代码定位 | 需要检查的外观与状态 |
| --- | --- | --- |
| 整个窗口 | --jn-sky、--jn-highlight、--jn-peach、--jn-pink、--jn-blue、--jn-surface、--jn-raised、--jn-text、--jn-spectrum | 标题栏、左右分栏、最大化和独立窗口要连贯。暗色正文、次要文字、链接、焦点、禁用、警告和危险操作都要能分辨 |
| 背景 | data-jn-stage、data-jn-ambience、data-jn-light、--jn-art-glass、--jn-art-shafts、--jn-art-haze、--jn-art-breath、--jn-art-stage-left、--jn-art-stage-right | 按乐队选用。MMJ 保留左右舞台光和呼吸点阵，N25 只有悬浮碎片和门槛下的倒影缓动。检查右键菜单的背景动画、系统减少动态效果、切到后台和切换主题。检查首屏、长会话中段和末尾，确保背景层不挡点击、不跟正文滚动 |
| 聊天区底板 | `[data-app-shell-surface-backing]`、`::before`、`::after`、test-first-turn.mjs | Windows Codex 26.1218.6710.0 将实色背景移到了 `::before`。新聊天、首条消息和缓存会话里都要检查底板及其前置伪元素是否透明，并保留 `::after` 的分栏描边。只看到角落四叶草时，先看底板，再查装饰层宽度。 |
| 正文安全区 | fitGutters、syncGutters、data-app-shell-main-pane、--jn-gutter-l、--jn-gutter-r、data-jn-welcome、data-jn-thread-page | 发出首条消息后，旧输入框可能仍在同一页。背景应跟随可见输入框，右侧装饰止于聊天区和摘要栏的分界。N25 新对话可以在纪念票两侧展示碎晶与远岸，进入对话后门和反光都要留在正文外。将主栏缩至约 960 像素，检查附件增删、首条消息发出、桌面窗口还原、右栏展开和 150% 缩放。正文下方应保留安静的雾带与星屑，按[背景与阅读层次](READABILITY.md)检查蓝色链接和行尾。切回 MMJ 后，确认底层透明、25 时的碎晶和倒影都已消失，四叶草和应援灯随留白收窄。 |
| 助手正文图片 | `data-markdown-text-style="assistant-message"`、`data-wide-markdown-block-kind="image"`、[test-message-images.mjs](https://github.com/3031637853/codex-jump-night/blob/main/skin/test-message-images.mjs) | Codex 26.1209 的单图段落会比正文宽。上限取段落所在容器的可用宽度，图片按比例缩小。用宽条截图、窄引用、竖图、小图、图集测左右边界，并核对点击放大、附件、表格、图表仍走各自的布局 |
| 聊天顶栏 | data-app-shell-header-toolbar、data-app-shell-header-slot、data-thread-summary-panel-toggle | 标题、项目切换、更多、分享、输出和侧栏按钮。检查按下态、分割线、拖动窗口热区以及滚动后的遮罩 |
| 消息 | data-user-message-bubble、data-message-author-role、`--jn-edit-*`、test-edit-message.py | 短句、长文本、附件、多图、编辑已发送消息、保存和取消。检查正文、工具运行、思考、失败和复制反馈。编辑时核对焦点描边、选区、光标、取消、发送和忙碌状态，保持编辑框打开切换乐队，检查草稿是否保留 |
| 标题与段落 | --jn-art-leaf、--jn-art-spark、--jn-art-opening、--jn-art-quote、--jn-art-divider | H1 至 H3 的图案和颜色、换行、引用、列表、分隔线。检查装饰是否撞字或被裁剪，复制内容不带装饰 |
| 表格与代码 | data-markdown-table、data-code-block、ActionBar- | 表头背景、边距、分隔线、圆角、首行、滚动条、语言标签、换行和复制按钮。保留代码高亮和差异配色 |
| 右侧摘要 | `aside[data-app-shell-focus-area="right-panel"]`、`data-summary-panel-variant="summary"`、`--jn-summary-*`、test-summary.mjs | 打开摘要后从标题到底部共用一层毛玻璃。检查顶栏、分隔线、短列表下方留白、滚动中的标题和拖宽后的边缘。收起或切到文件和网页时玻璃消失，独立浮卡保留圆角，降低透明度时使用实色。 |
| 浮卡与文件面板 | data-summary-panel-variant、data-slot、data-app-shell-trailing-sidebar、data-app-shell-tab-panel-controller、data-app-shell-tab-row、data-viewer-header-item | 检查输出、来源、子智能体和查看全部。展开文件夹后看独立标签栏的选中底色、路径、工具按钮、地址与筛选框、文件树的 `--trees-*-override`、滚动条和分栏边缘。缩窄时表情避开面板，图片、代码和网页内容保留原色 |

### 消息历史条要分三处改

1. 在主题表里找 data-thread-user-message-navigation-rail-list。普通刻度的长度由原生 Marker- 的 ::before 按 --marker-progress 做 scaleX。保留这层变换，在外层缩放刻度和书签。N25 把 30 px 宽的标记缩至 66%，36 px 的按钮仍按原尺寸响应鼠标。
2. 当前项由 style.mjs 的 railSel、tickSel 一段标记成 data-jn-current-turn。图案在按钮的 ::after。N25 用 11 px 碎晶，鼠标经过、拖动和键盘聚焦时，书签与图案之间仍留至少 4 px。分别检查静止、邻近刻度伸缩、当前项与悬停项不同、首尾、跨页和重复点击。
3. 悬停卡片挂在正文之外。当前客户端从 data-radix-popper-content-wrapper 进入 data-slot="popover-content"，内容是 data-thread-user-message-navigation-tooltip-preview。外壳透明，内层单独画底、圆角和阴影。检查长标题截断、摘要换行、书签按钮和边缘。另测项目和会话的手动 popover，两者不共用定位容器。

## 导航、按钮和菜单

| 入口 | 代码定位 | 需要检查的外观与状态 |
| --- | --- | --- |
| 左侧导航 | data-sidebar-navigation-root、data-app-action-sidebar-project-create、data-jn-icon、--jn-icon、--jn-art-score-soft | Codex 切换器、置顶、项目、最近、搜索、筛选、更多、资料空间、插件、智能体、展开后菜单、独立侧栏和悬浮侧栏。逐一看常态、选中和悬停。项目栏筛选按钮右边应能看到并点击新建项目。只有主题提供替换图标时才隐藏原图，MMJ 沿用加号，25 时显示带加号的文件夹 |
| 项目与会话 | data-app-action-sidebar-project-row、data-app-action-sidebar-thread-row、data-interactive-row-button、data-thread-title-trigger、data-jn-field-ring="rename"、`--jn-rename-*`、test-fields.py | 仅外层行画选中底，展开和收起的文件夹有区别。分别编辑项目名和会话名，切换乐队后检查底色、描边、文字、光标和选区，确认首字有留白、长标题可滚动。检查新建项目弹窗、源文件夹、添加、取消、创建 |
| 侧栏「项目」右侧加号 → 创建项目 | `.codex-dialog`、`input[name="project-name"]`、`#chatgpt-project-name`、`node skin/test-project-dialog.mjs` | 26.1218 的占位文字是示例项目名。按字段标识识别新版，旧版保留标题、名称、文件夹和提交按钮的组合判断。检查名称框聚焦、失焦和校验，源文件夹未加载、为空和已有内容三种状态，以及添加和创建按钮。切换主题后标题图案与按钮应同组。 |
| 导航图标文件 | [art/n25](../art/n25) 对照 theme.css 的 data-jn-icon 和 --jn-small-icon | compose、search、filter、folder、folder-open、pages、plugins、agent、more-grid、home、calendar、clock、branch、cube、map、images、explore、film、sites、more、project-add、pin、archive、add。后几个小动作还要看悬停时的原生按钮 |
| 额度与未读 | --jn-meter-art、data-jn-usage、syncUsage、localizeUsage | 头像旁的单环、额度图标、余量颜色、重置时间和点数说明。检查首次打开、刷新、低额度、未读点、Dot 计数与完成提示 |
| 输入框 | data-jn-input-host、data-jn-mark、data-jn-logo、--jn-unit | 抬高的队徽边缘、焦点、背景、光晕、底部遮罩、附件、拖入和多行输入。从侧栏项目打开新对话，检查 data-composer-utility-rail 的主机和项目选择器，核对悬停、展开、键盘焦点、模型按钮描边和窄窗内嵌态。切换主题后再切回，首条消息发送后按原生行为收起选择器 |
| 输入按钮 | --jn-dictate-art、--jn-voice-art、--jn-send-button-art、--jn-queue-art、--jn-pause-art、--jn-resume-art、--jn-end-dictation-art、--jn-stop-art | 听写、语音、发送、排队、暂停、继续、结束听写、停止。空输入到有文字、快速发送、切换到忙碌以及 Esc 二次确认时都要看，图标和按钮外框要有间距。MMJ 和 25 时的发送键都用完整圆环和一个居中图案，右上角不加点缀 |
| 网页对话转入 Codex | `data-composer-rows="responsive"`、`data-composer-trailing-controls`、`aria-busy`、test-theme-surfaces.mjs | 展开从网页同步的聊天，检查单行输入和窄窗换行。模型、听写、停止键之间应透出输入框底色。转入时和可以中断后，停止图标都只保留自身轮廓。 |
| 权限、模型和强度 | data-composer-navigation-target、data-model-picker-view、data-model-picker-power-slider、data-reasoning-slider | 完全访问警示、模型选中与悬停的留白、滚动条、锁定点、快速拖动、Ultra 和持续模式。保留控件原有手势 |
| 持续模式渐变 | --jn-orbit-fill、--jn-orbit-ink、data-persistent、data-model-picker-power-slider-orbit-field | CSS 版会平移两份色带，渐变首尾要同色。Canvas 版和 Ultra 共用底图，只给持续模式的着色层换色。切换乐队后检查两种渲染方式和旧版滑条，保留星点和 ∞ 原有的合并动画 |
| 持续模式计时 | data-above-composer-portal、data-composer-timer-only、[role=timer]、data-codex-composer-reference-drop-target、`--jn-headroom` | 新版将独立计时条放在输入框上方的插槽里，旧版将它直接放在输入框前。宽度 ≥ 400 px 时左缩进 16 px，距输入框上沿 8 px。窄窗和提问保留独立行。队列或目标与计时同时出现时只有一行占用队徽旁的留白。不要移动带其他任务操作的组合控件 |
| 任务和队列 | data-composer-rail、data-jn-side-rail、.vertical-scroll-fade-mask、--jn-rail-* | 排队按钮和入队后的列表各看一次。宽屏看与输入框相接的 2 px 边线，窄屏看独立卡片。检查抓手、引导、编辑、删除、暂停、出错与多条滚动。让目标或提问同时出现，切换乐队后核对队徽间距和已有内容 |
| 通用弹窗 | --jn-glass、--jn-pane、--jn-frost、--jn-edge、--jn-float、--jn-dialog、--jn-popup-outline、--jn-popup-hover、--jn-popup-ink、--jn-popup-muted、--jn-hover-wash | 检查 dialog、menu、listbox、tooltip、原生手动 popover、Radix、命令面板、右键菜单 data-jn-context、顶部通知和撤销。父层与实际卡片都查计算样式，避免双底、双阴影和弹出首帧闪到左上角 |

## 其他页面与乐队专属内容

| 入口 | 代码定位 | 要过的状态 |
| --- | --- | --- |
| 新对话纪念票 | renderPrint、ticketPalette、tintTicket、moveTicket、.jn-ticket、.jn-stub | 首次显示清晰度、票号居中、条码、队徽对比、主色取样、反光、视差、点击换图以及减少动态效果。输入消息后移除票面 |
| 右键队徽 | settingsMenu、data-jn-audio、data-jn-design、.jn-sections、.jn-pass、.jn-tear、.jn-tear-hint、.jn-library | 操作音效、语音、设置、乐队主题撕票、待切换票、纪念票、表情与语音、版本更新。测加载失败、反向切换、排序、重置、窄窗口和 Esc |
| 撕票切换 | .jn-caption、data-jn-exchange、switch_目标乐队ID.mp3 | 弯箭头在票外指向票根。点击文字、拖过阈值、按 Enter 都只切换一次，票面与名称同步更新。短拖松手时没有切换音。检查静音、减少动态效果、连续点击、撕到一半关闭弹窗和跨窗口同步 |
| 表情与语音 | bandMedia、theme.json、art/media.json、art/stickers、art/audio、show | 按[事件表](../art/README.md)核对队徽、翻票、新建聊天、排队、引导、开始、完成、重试、点赞、搜索和书签。分别验收短任务和 90 秒以上的完成反馈。默认每组 20 张，核对同一角色的日语原句、右键试听、设置里的缩略图和语音选择。切换两次后再断开后台复测当前组，保留手动跨组混选与静音。 |
| 点击与动效 | tap、prepareTap、nativePopup、art/tap-frames.webp、skin/build-tap.py | 留用共用点击效果时也要验按钮和正文、连点冷却、弹窗、减弱动画、输入和拖动。静止页面不做持续图像处理 |
| Codex 设置与业务页 | data-settings-panel、data-settings-nav-scroll-container、data-settings-standard-rows、data-library-card | 设置搜索、分类、行、开关、下拉和危险按钮。逐页看项目、资料空间、模板、站点、插件、代码审查、定时任务和更多入口。标题卡和滚动页头不要叠两条底 |
| Dot、图片和独立窗口 | style.css 搜 Dot、data-image-preview-toolbar、data-image-preview-composer、data-viewer-header-item | Dot 对话、附件、输入框、顶底渐隐。图片预览的缩放、打开、下载、工具栏和独立输入框。检查拆窗重开，不修改图片本身、网页内容、终端和编辑器画布 |

## 复查顺序

1. 先用同一条消息、同一尺寸留底。记录客户端版本、页面入口、触发动作、对应选择器和截图位置。本次依据是 Windows Codex 26.1209.2770.0 的长对话左侧刻度和悬停预览，场景参考是国服无人「世界」湖边实机图。
2. N25 两侧场景的湖景源文件在 [build-n25-stage.py](https://github.com/3031637853/codex-jump-night/blob/main/skin/build-n25-stage.py)。调整门、石阶或倒影后执行 `python skin/build-n25-stage.py`，再执行 `node skin/build-n25-thread.cjs`。仅修改晶面和远岸时只需后一步。新对话和已有对话共用同一组边缘图。stage.svg 仅在制作时使用。检查 `art/n25/thread-{sky,bank,shore}.svg` 与 `stage.svg`。旧雾图只用于设计稿对照。
3. 执行 `node skin/preview.mjs`，再依次跑 `node skin/test-first-turn.mjs`、`node skin/test-message-images.mjs`、`node skin/test-n25.mjs`、`node skin/test-theme-surfaces.mjs`、`node skin/test-version.mjs`、`node skin/test-offline-media.mjs`。依次覆盖项目入口与首条消息的背景、图片宽度与查看器、主题和队列切换、文件分栏与编辑消息及持续计时、历史跳转与设置、离线素材。Node 测试需要 Playwright 和 Edge。
4. 按改动补跑 skin 下的 test-*.py。消息跳转看 test-version.mjs，test-rail.py 负责输入框上面的队列。最后核对桌面端的静止、悬停、选中、拖动、键盘、窄屏与重启。若涉及懒加载，分别测冷启动和来回切换。切回 MMJ 再确认共用样式没有被污染。
5. 把已验证的入口和未验证的项目分开记。下次遇到客户端结构变化，把新属性和失效原因补在对应行，同时补一个能复现旧故障的测试。发布前另走前三版升级验证。

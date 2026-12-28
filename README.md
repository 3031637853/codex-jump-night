# Jump Night for Codex

![Codex 世界计划皮肤 Jump Night，MORE MORE JUMP！四周年纪念票](docs/cover.jpg)

平时挺喜欢玩PJSK，比较喜欢 MORE MORE JUMP！正好写代码又经常用 Codex，所以就想着干脆给自己做套 MMJ 的皮肤，想着应该也有别的烤批在用 Codex，就把代码也整理了一下发GitHub。

不过这套皮肤目前还是个半成品，而且我只在 Windows 11 上测过商店版 Codex `26.1218.6710.0`，所以如果你用的版本跟我不一样，可能会有些地方对不上。macOS 和 Linux 也加了启动脚本，目前还没在这两个系统上实机测试。

**[下载正式版](https://github.com/3031637853/codex-jump-night/releases/latest)** · [安装说明](#怎么装) · [界面展示](#界面展示) · [任务通知](#windows-notifications) · [声音和动效](#声音和动效) · [版本更新](#设置和版本更新) · [项目结构](#项目结构) · [换插画和表情包](#换插画和表情包) · [素材配置说明](art/README.md) · [更新和卸载](#更新和卸载) · [常见问题](#遇到问题怎么办)

**v0.4.4** 修复了 Windows 上从桌面快捷方式启动 Codex 时，偶尔要双击第二次才能加载皮肤的问题。持续模式的滑条也会跟着乐队主题换渐变色了。[查看启动问题 #1](https://github.com/3031637853/codex-jump-night/issues/1)

第一次启动时默认用 MMJ 主题。右键点输入框右上角的队徽，打开「设置 → 乐队主题」，点一下票根或按住往下撕，就能换到 25 时主题。切换时会播放对应乐队的音效，下次启动会沿用上次选的主题。

只想换张插画的话，直接点新聊天页的纪念票就行。两套主题可以分别选票面、排表情包的顺序，也可以共用喜欢的插画、表情和语音。[查看设置界面](#设置和版本更新)

平时用 Git 的话，建议[直接克隆仓库](#用-git-安装)。新功能和修复会先推到主分支，这样就能随时在原目录更新，不用等下一次 Release。如果平时不用 Git，直接下载上面的正式版就好。

## 界面展示

下面的新聊天和聊天截图来自随包的离线预览，对话是我写的例子。插件、资料空间和个性化设置截自 Codex。

### 25点，Nightcord见。

![25 时的新聊天页，四人纪念票和右侧水面上的门](docs/n25-home.png)

25 时有四人合照和六周年插画两张票面。聊天时，门和倒影在右下角，碎片主要分布在两边，中间留了一层很淡的点阵。背景不会跟着鼠标移动，碎片和水面的倒影会缓慢变化。想让它们静下来，可以右键点队徽，关掉背景动画。

![25 时的聊天页，包含表格、两条排队消息和输入框](docs/n25-chat.png)

### MORE MORE JUMP！的新聊天页

![新聊天页，项目列表在左边，周年插画在输入框上方](docs/home.png)

我把四、五、六周年的官方插画做成了纪念票。在聊天区移动鼠标，票面会跟着倾斜，光会沿着同一个方向扫过插画和票根，照到四叶草印花的时候会更亮一点。点击纪念票就能翻到下一张。票根会跟着插画换颜色，自己放进去的图也可以。到了成员生日，票根也会换成她的名字和应援色。

![点击插画时三张周年图依次切换](docs/album.gif)

### MMJ 的聊天页

![聊天页全貌，包括项目侧栏、消息、表格和带目标的输入框](docs/preview.png)

背景用了四个人的应援色，点阵和两边的光会慢慢动，打字和滚动时也会保持原来的节奏。要是觉得晃，可以在 Windows 的「设置 → 辅助功能 → 视觉效果」里关掉动画效果，皮肤也会跟着减少动效。

上图的输入框左边挂着当前目标。如果还有消息在排队，就会像下面这样往上叠，窗口太窄时再改成整行显示。Codex 中途提问时，目标和队列会单独排在问题框上方，答完就恢复原来的布局。

![两条待发送的消息叠在输入框左上方](docs/queue.png)

聊天记录长了以后，可以点左边的短条，或者按住鼠标上下拖动，跳到前面聊过的地方。当前这条旁边有个小标记，MMJ 用四角星，25 时用菱形。

聊天里用 Markdown 写的标题、表格、引用和代码块也改了样式。展开右边的「摘要」时，从标题到底部都是一整块毛玻璃。拖动分界线，正文和输入框会跟着聊天区居中，四叶草和 25 时的门也会跟着挪。切到文件预览时，右侧会恢复原来的底色。

![MMJ 聊天页展开摘要后，四叶草留在聊天区两侧](docs/mmj-summary.png)

### 表情包

点一下输入框右上角的队徽，就会弹出一张表情，再点一次会换下一张。两团各有 20 张简中表情，每位成员 5 张，都配了对应的日语原声。

![连续两次点击队徽，旁边依次弹出不同的表情](docs/logo.gif)

右边有空位的时候，表情会从输入框旁边冒出来。如果开了分栏，旁边放不下，它就会挪到 Logo 上面。

**平时聊天**

![实乃理在输入框右侧](docs/sticker-wide.png)

**右侧分栏打开时**

![遥在队徽上方](docs/sticker-split.png)

用 MMJ 主题新建聊天时，实乃理会来打招呼。如果发出去的消息进了队列，雫就会出来说「一起加油吧」。翻纪念票和点队徽用的是同一组表情，来回点也会接着上一次的顺序换。四个人都配了日服原声，右键点队徽就能[调音量或者静音](#声音和动效)。

<details>
<summary>查看 MMJ 的 20 张表情和对应的日语原声</summary>

**实乃理**

![实乃理：嘿嘿](art/stickers/01-done.png)
![实乃理：再来一次！](art/stickers/07-retry.png)
![实乃理：一起加油吧！](art/stickers/09-cheer.png)
![实乃理：锵锵～！](art/stickers/13-surprise.png)
![实乃理：谢谢！](art/stickers/17-grateful.png)

**遥**

![遥：交给我吧](art/stickers/02-welcome.png)
![遥：谢谢](art/stickers/03-thanks.png)
![遥：能做到哦！](art/stickers/10-stage.png)
![遥：好可爱……！](art/stickers/14-cute.png)
![遥：太好了……！](art/stickers/18-relief.png)

**爱莉**

![爱莉：交给我吧！](art/stickers/05-start.png)
![爱莉：不错嘛！](art/stickers/11-save.png)
![爱莉：请多关照！](art/stickers/15-hello.png)
![爱莉：给，拿好！](art/stickers/19-offer.png)
![爱莉：加油啊](art/stickers/20-encourage.png)

**雫**

![雫：哎呀……](art/stickers/04-empty.png)
![雫：一起加油吧](art/stickers/06-wait.png)
![雫：太好了呢](art/stickers/08-pass.png)
![雫：呵呵呵](art/stickers/12-smile.png)
![雫：对不起](art/stickers/16-sorry.png)

[日语台词和录音出处](art/README.md#音频来源)　想换掉自动弹出的表情，可以看看[表情配置](art/README.md#触发场景)。

</details>

<details>
<summary>查看 25 时的 20 张表情和对应的日语原声</summary>

**奏**

![奏 · 欢迎回来](art/stickers/21-kanade_welcome.png)
![奏 · 再等我一下](art/stickers/25-kanade_wait.png)
![奏 · 加油啊](art/stickers/29-kanade_cheer.png)
![奏 · 谢谢](art/stickers/33-kanade_thanks.png)
![奏 · 唔……](art/stickers/37-kanade_hmm.png)

**真冬**

![真冬 · 一起加油吧！](art/stickers/22-mafuyu_together.png)
![真冬 · 太好了！](art/stickers/26-mafuyu_glad.png)
![真冬 · 游戏通关了呢](art/stickers/30-mafuyu_clear.png)
![真冬 · 我不太明白](art/stickers/34-mafuyu_unsure.png)
![真冬 · 对不起](art/stickers/38-mafuyu_sorry.png)

**绘名**

![绘名 · 还挺行的嘛](art/stickers/23-ena_impressed.png)
![绘名 · 请多关照♪](art/stickers/27-ena_hello.png)
![绘名 · 再睡5分钟……](art/stickers/31-ena_sleep.png)
![绘名 · ……好开心](art/stickers/35-ena_happy.png)
![绘名 · 下次见～](art/stickers/39-ena_bye.png)

**瑞希**

![瑞希 · 我回来了！](art/stickers/24-mizuki_home.png)
![瑞希 · 我会继续加油的](art/stickers/28-mizuki_effort.png)
![瑞希 · 很可爱吧？](art/stickers/32-mizuki_cute.png)
![瑞希 · 呵呵呵](art/stickers/36-mizuki_laugh.png)
![瑞希 · 我真的很开心哦](art/stickers/40-mizuki_happy.png)

[日语台词和录音出处](art/README.md#音频来源)　[表情触发场景](art/README.md#触发场景)

</details>

### 输入框和模型选择

![发送、停止、暂停、继续、听写、停止听写、语音模式和排队的图标](docs/buttons.png)

按下侧栏和输入框里的按钮时，鼠标周围会闪过一圈薄荷色的光，彩色碎片随之散开。在离线预览里点一下绿色四叶草，还能看到发送按钮变成粉色的停止键。

![点击按钮时的光圈和碎片](docs/click.gif)

选模型和调思考强度的时候我把点击特效关了，免得挡住选项。点输入框右下角的模型名就能调思考强度，再点面板里的模型名就能换模型。等 Codex 开始思考，「正在思考」这几个字上会有一道彩色的光扫过去。

**思考强度**

![思考强度滑块](docs/effort.png)

**模型列表**

![模型列表和当前选项](docs/models.png)

### 项目侧栏和剩余额度

MMJ 的项目收起来时是浅橙色的线框文件夹，展开后前盖会打开，颜色也会变成薄荷绿。25 时的侧栏和输入框换成了蓝紫色的线框图标。

「创建项目」弹窗也会跟随当前主题切换配色。[查看 MMJ 预览](docs/mmj-project.png) · [查看 25 时预览](docs/n25-project.png)

![侧栏图标和项目文件夹的展开、收起状态](docs/sidebar-icons.png)

左下角的额度环会随着剩余额度变短。

![左下角的额度环](docs/quota.png)

点开额度环就能看到用量卡片。这里借用了打歌时的血条，剩多少额度，血条就有多长。剩余额度降到 20% 或以下时，血条会变红。把鼠标放到百分比上，还能看到多久以后重置。

![用量卡片，每周额度剩余 68%，额外点数为 0](docs/usage-life.png)

### 插件、资料空间和设置

插件和资料空间里，搜索、筛选和新建还在原来的位置。我把它们和标题放进了同一张圆角卡片里，这样两边就能多露出来一点背景。

![自定义里的插件页](docs/plugins-header.png)

![资料空间里的站点分类](docs/library-header.png)

设置里也沿用了聊天正文的标题样式。比如打开「设置 → 个性化」，就能看到标题前的四叶草，下面的记忆和写作偏好按组分开。

![个性化设置里的标题和记忆卡片](docs/settings-detail.png)

### 右键菜单

在输入框里点右键，可以撤销、重做、剪切、复制和粘贴，也可以只粘贴纯文本。在聊天正文里点右键可以复制整条消息，先选中一段文字就只复制选中的部分。在页面空白处点右键可以全选。左侧项目和聊天列表的右键菜单也换了样式。

如果要用拼写检查等原生功能，按住 Shift 再点右键就行。遇到文件或特殊格式粘贴不了，也可以直接用系统粘贴快捷键。

<a id="windows-notifications"></a>

### Windows 任务通知（实验分支）

![右下角的任务完成通知](https://raw.githubusercontent.com/3031637853/codex-jump-night/experiment/windows-notifications/skin/notification/sample.png)

右下角这张卡片还在单独测试，主分支和 Release 都保留了系统通知。想看看效果的话，下载并解压[实验分支](https://github.com/3031637853/codex-jump-night/archive/refs/heads/experiment/windows-notifications.zip)，双击 `skin/notification/preview.cmd` 就能预览。

要在任务完成时自动弹出这张卡片，Codex 得允许主进程调试。商店版 `26.1201.5006.0` 关掉了这个选项，所以这个版本只能预览。其他版本可以按[实验分支里的说明](https://github.com/3031637853/codex-jump-night/tree/experiment/windows-notifications/skin/notification)检查和试用。

## 怎么装

先选一种方式拿到皮肤文件。平时不用 Git 的话，直接下载正式版就行。已经下载或克隆好的，可以直接看自己系统的启动步骤。

| 系统 | 下载 v0.4.4 | 解压后的启动方式 |
| --- | --- | --- |
| [Windows](#windows) | [Windows ZIP](https://github.com/3031637853/codex-jump-night/releases/download/v0.4.4/Jump-Night-v0.4.4-Windows.zip) | 双击 `启动 Jump Night.cmd` |
| [macOS](#macos) | [macOS / Linux ZIP](https://github.com/3031637853/codex-jump-night/releases/download/v0.4.4/Jump-Night-v0.4.4-macOS-Linux.zip) | 双击 `mac-start.command` |
| [Linux](#linux) | [macOS / Linux ZIP](https://github.com/3031637853/codex-jump-night/releases/download/v0.4.4/Jump-Night-v0.4.4-macOS-Linux.zip) | 在皮肤目录运行 `sh linux-start.sh` |

三个系统都需要先装好 Codex 桌面端。启动皮肤时会打开本机调试端口，同一台电脑上的其他程序也可能通过它操作页面。完全退出 Codex 后，端口就会关闭。

如果下载的是 v0.2.0，Mac 和 Linux 的启动文件还叫 `Jump-Night.command` 和 `Jump-Night.sh`，下面的命令换成对应的旧文件名就能用。

### 下载正式版

打开 [Releases](https://github.com/3031637853/codex-jump-night/releases/latest)，在页面下方展开 **Assets**。Windows 下载以 `Windows.zip` 结尾的文件，macOS 和 Linux 下载以 `macOS-Linux.zip` 结尾的文件。

解压后，打开里面的 `Jump-Night` 文件夹。能同时看到 `art`、`skin` 和启动脚本的地方，就是下面说的「皮肤目录」。把整个文件夹放到平时不会清理的位置。启动时还会用到里面的脚本和图片，所以要一起保留。

如果想先看看效果，直接双击 `交互预览.html` 就能在浏览器里试用，不用安装 Node.js，也不用退出 Codex。

### 用 Git 安装

在准备存放皮肤的目录里打开终端，运行下面两行命令。

```sh
git clone https://github.com/3031637853/codex-jump-night.git
cd codex-jump-night
```

源码可以直接运行，不用编译。接下来和正式版一样，按下面对应系统的步骤启动就行。以后想更新，在这个目录里运行 `git pull --ff-only`，然后完全退出 Codex，再用原来的脚本启动。

如果没装 Git，也可以[下载主分支 ZIP](https://github.com/3031637853/codex-jump-night/archive/refs/heads/main.zip)。这样也能用上最新改动，不过下次更新要重新下载。源码里没有现成的离线预览，想在浏览器里看效果可以[自己生成](#想自己改的话)。

### Windows

#### 准备一下环境

先确认微软商店版 Codex 本身能正常打开，再去外观设置里选深色。下面这两项如果已经有了，就可以直接启动。

- [Node.js](https://nodejs.org/en/download) 选 Windows 的 LTS 安装包（.msi），版本至少要 22.4。按默认选项装好，再继续下一步。
- **PowerShell 7** 会优先用 Codex 运行环境里自带的那份。如果启动时提示找不到 `pwsh`，再按[微软的安装说明](https://learn.microsoft.com/zh-cn/powershell/scripting/install/installing-powershell-on-windows)装。Windows 自带的 PowerShell 5.1 单独用不行。

#### 启动

1. 等手头的任务结束并保存好工作后，点 Windows 右下角托盘的小箭头，找到 Codex，右键退出。这里稍微注意一下，如果只点窗口右上角的叉，Codex 可能还在后台运行。
2. 打开皮肤目录，双击 **启动 Jump Night.cmd**，脚本会自动启动 Codex 并加载皮肤。

以后想从桌面启动的话，可以右键「启动 Jump Night.cmd」，选择「显示更多选项 → 发送到 → 桌面快捷方式」。原来的 Codex 快捷方式也可以留着，方便换回原版。

### macOS

1. 安装 [Node.js](https://nodejs.org/en/download) 22.4 或更新版本。用默认安装方式的话，下载 macOS 的 LTS 安装包即可。
2. 打开 Codex，选好深色外观。等任务结束后按 **⌘Q** 完全退出。
3. 在访达里打开皮肤目录，双击 **mac-start.command**。它会打开终端并启动 Codex，使用期间请保留这个终端窗口。

如果双击打不开，或者你用 nvm 管理 Node.js，可以从终端启动。先输入 `cd`，加一个空格，把皮肤文件夹从访达拖进终端，按回车。然后运行下面这条命令。

```sh
sh mac-start.command
```

脚本会在系统和个人的「应用程序」目录里查找 Codex。如果提示找不到，可以在命令末尾加一个空格，再把 `Codex.app` 拖进终端，填入它的实际路径。例如应用放在桌面时可以这样启动。

```sh
sh mac-start.command "$HOME/Desktop/Codex.app"
```

### Linux

1. 确认 Codex 的 Electron 桌面客户端能正常运行。只有 Codex CLI 或网页版的话，用不了这套皮肤。
2. 安装 [Node.js](https://nodejs.org/en/download) 22.4 或更新版本。可以运行 `node -v` 查看版本。
3. 在 Codex 里选好深色外观，等任务结束后完全退出，包括托盘里的后台程序。
4. 在文件管理器里打开皮肤目录，右键空白处选「在终端中打开」，然后运行下面这条命令。使用期间请保留终端窗口。

```sh
sh linux-start.sh
```

如果脚本找不到客户端，就把桌面程序的完整路径放在命令后面。比如你用的是 AppImage，文件放在 `~/Applications/Codex.AppImage`，就运行下面这条命令。记得换成自己电脑上的路径和文件名。

```sh
sh linux-start.sh "$HOME/Applications/Codex.AppImage"
```

### 怎么确认启动成功

打开一条聊天，看到输入框右上角的 **乐队队徽**就说明皮肤加载好了。窗口太矮时队徽会隐藏，可以先把窗口拉高一点。

macOS 和 Linux 的启动脚本还没有实机测试。如果终端提示没有收到调试地址，先完全退出 Codex 再试。部分桌面客户端会屏蔽调试参数，或者使用不同的页面地址。目前脚本支持允许本机调试且页面地址为 `app://-/` 或 `app://codex/` 的客户端。

### 平时怎么用

只要 Codex 还在后台，新开的窗口也会加载皮肤。完全退出或重启电脑后，想继续用皮肤，就按上面对应系统的方式再启动一次。

如果只是想用这套深色配色，可以打开 `theme.txt`，复制整行主题代码，到 Codex 的外观设置里导入。之前自己调过颜色的话，记得先备份。这样用就不用运行启动脚本，也不用开调试端口。

## 声音和动效

右键点击输入框上的 队徽，可以分别调整操作音效和角色语音的音量，也可以全部静音。点音符或麦克风可以试听。右上角的四个图标依次控制背景动画、点击特效、自动表情和静音。关掉自动表情以后，仍然可以点队徽查看。

![队徽右键菜单](docs/settings.png)

左键点队徽时，表情会配上对应成员的日语原声。新建聊天、切换纪念票插画也能听到语音。用 MMJ 主题时，如果回复超过 90 秒，默认会弹出雫的「太好了呢」，配上她在剧情里说的「よかったわ」。如果几件事紧接着发生，自动语音会跳过，避免打断上一句。

切到「25点，Nightcord见。」后，奏、真冬、绘名和瑞希也各有 5 张简中表情，配的是她们在日服剧情里说过的原句。新建聊天时奏会说「欢迎回来」，消息排队时会说「再等我一下」。右键队徽打开「设置 → 表情与语音」就能在两团之间混选，也能[查看全部台词和原声出处](art/README.md#音频来源)。

打开菜单、发送消息和等待确认都有提示音。声音文件和日服原始出处见 [音频来源](art/README.md#音频来源)。

## 设置和版本更新

右键点输入框上的队徽，打开「设置 → 乐队主题」。点右侧票根、按住它往下撕，或直接点票下方的「撕下切换主题」，都能在 MMJ 和 25 时之间切换。撕到一半想取消，轻轻往回拖再松手就行。切换音量跟着队徽右键菜单里的「音效」走。

![乐队主题和可以撕下的票根](docs/band.png)

在「纪念票」里选好新聊天页要用的插画，就能按顺序或随机轮换。「表情与语音」里的「队徽轮播」决定点队徽时会出现哪些表情，「触发场景」可以指定新建聊天、消息排队或回复完成时用哪一张。点表情下方的语音条可以试听和换台词。

![选择新聊天页的纪念票](docs/ticket-library.png)

![设置表情、语音和触发场景](docs/sticker-library.png)

桌面版每天最多自动检查一次 GitHub 正式版。有更新时，队徽旁边会多一颗小星星，打开「版本更新」看过就会消失。这里也可以关闭自动检查，或者手动检查。下载和安装由你决定。

![设置里的版本信息](docs/version.png)

版本号里带 `dev` 的是开发版。这里仅比较正式版的版本号，所以即使显示「已是最新正式版」，主分支也可能有新的提交。

有更新时，点「下载新版」就能打开 GitHub 发布页。皮肤不会自动替换本地文件，换版本的方法见[更新和卸载](#更新和卸载)。

## 项目结构

启动脚本会从它所在的这份项目里读取皮肤。如果电脑上同时留着几个版本，先看看平时用的快捷方式指向哪个文件夹，再去那里面换图。

下面是源码的目录。Release 按系统打包，只保留对应的启动脚本，另外附带两份生成好的 HTML 预览。

~~~
codex-jump-night/
├── 启动 Jump Night.cmd       Windows 入口
├── mac-start.command       macOS 入口
├── linux-start.sh           Linux 入口
├── 预览皮肤.cmd              在 Windows 上生成离线预览
├── theme.txt                可以单独导入 Codex 的配色
├── art/                     皮肤实际使用的素材
│   ├── albums/              新聊天页的插画
│   ├── stickers/            表情包
│   ├── audio/               角色语音和操作音效
│   ├── README.md            素材目录、配置字段和修改示例
│   ├── media.json           插画、表情的播放顺序和事件配置
│   ├── unit.webp            MMJ 队徽
│   ├── n25/                 25 时的队徽、图标和背景
│   └── *.svg                图标、背景和装饰
├── themes/
│   ├── mmj/                 MMJ 的配色、纪念票和默认素材
│   └── n25/                 25 时的配色、纪念票和默认素材
├── upgrade.cmd              Windows 旧版迁移
├── upgrade.command          macOS 和 Linux 旧版迁移
├── skin/                    启动、换肤、预览和测试代码
│   ├── launch.ps1           Windows 启动脚本
│   ├── launch.mjs           macOS 和 Linux 启动脚本
│   ├── attach.mjs           给已经打开的窗口加载皮肤
│   ├── watch.mjs            在新窗口打开或页面刷新后重新加载
│   ├── style.css            布局、颜色和动画
│   ├── style.mjs            读取素材、识别界面元素和处理交互
│   ├── library.mjs          读写设置、主题和共用素材
│   ├── upgrade.mjs          升级时导入旧版素材和配置
│   ├── release.mjs          查询 GitHub 正式版
│   ├── preview.mjs          生成交互预览和按钮对照
│   └── package.py           打包两个平台的发布文件
├── docs/                    README 用的截图、封面和动图
├── README.md
└── LICENSE
~~~

## 换插画和表情包

右键队徽，在「设置 → 纪念票」里点文件夹图标，就能打开当前使用的 `art`。自己的图片和语音也放在这里。

| 文件夹 | 用途 |
| --- | --- |
| [albums](art/albums/) | 新聊天页的插画，建议用横图 |
| [stickers](art/stickers/) | 表情包，建议用透明背景 |
| [audio](art/audio/) | MP3 语音和操作音效 |

放好文件后切回设置就能看到。点图片可以加入或移出轮播，点「排序」可以调整顺序。点表情下面的语音可以试听和换配音，「触发场景」里能指定每个场景用哪张图。

两套主题共用上面三个文件夹。插画和表情的选择、顺序和触发场景保存在 [art/media.json](art/media.json)，上次选中的主题则记在个人设置里。如果想手动改配置，或者让 AI 帮忙，直接看 **[素材配置说明](art/README.md)**，里面有字段、示例和台词出处。

同名替换图片或音频后，重新加载皮肤就能清掉旧缓存。想同步更新离线预览，可以运行 `node skin/preview.mjs`。

## 更新和卸载

从 v0.1.0 到 v0.4.3 的所有正式版都可以直接升级到 v0.4.4。如果在旧版里加过素材或改过播放设置，先保留旧目录，按下面的步骤导入。第一次安装可以直接看[启动步骤](#怎么装)。

**用压缩包安装的**

1. 把新版解压到旧版旁边，让两个文件夹都留着。
2. 在**新版目录**里，Windows 双击 `upgrade.cmd`，macOS 双击 `upgrade.command`，Linux 在终端运行 `sh upgrade.command`。
3. 根据提示填入**旧版目录**。导入完成后，从新版目录启动皮肤。如果平时用桌面快捷方式，也把它指向新版启动脚本。

**用 Git 安装的**，先保存本地修改，再运行 `git pull --ff-only`。如果是第一次从旧版升级，更新后立即运行上面的迁移工具，在路径提示处直接回车。工具会从 Git 记录读取更新前的版本。如果已经切过分支，建议直接指定备份目录，或在新版目录运行 `node skin/upgrade.mjs . 0.2.0`，把最后的版本号换成更新前的实际版本。

工具会复制新增的素材和替换过的同名文件，旧目录会保留。已经迁移过的同一份旧版再次导入会跳过。新包和旧包各自使用所在目录的 art。原目录更新源码时，请保留自己改过的 art/media.json 和素材。

更新完成后，完全退出 Codex，再用对应系统的启动脚本打开。

**换回原版**只要完全退出 Codex，再从原来的 Codex 图标打开就行。哪天想卸掉皮肤，把自己加的图片备份好，再删掉皮肤文件夹和自己建的快捷方式就可以了。如果另外导入过 `theme.txt`，记得在外观设置里把配色也换回来。

## 遇到问题怎么办

- **提示 Codex 正在运行**　从托盘退出再开。已经用 Jump Night 启动过，只是皮肤掉了，可以直接再双击一次启动文件补载。
- **只有配色变了，其他都没变**　看一下是不是只导入了 `theme.txt`，或者点了原来的 Codex 快捷方式。
- **看不到周年图**　打开一条还没发过消息的新聊天。已有聊天里不放这张图。
- **换了图片还是旧的**　先确认改的是快捷方式指向的那份文件夹。Windows 可以再双击一次启动文件补载，macOS 和 Linux 请完全退出后重新启动。如果看的是离线预览，记得重新生成后再刷新浏览器。
- **点队徽能看到图，但回复结束没弹**　看看 `events` 里的 `done` 有没有填对。自动表情是根据页面上出现的按钮和消息来判断的，窗口太窄、上下左右都放不下时也会跳过。
- **提示没找到本机调试端口**　先从托盘完全退出，确认用原来的快捷方式能正常打开 Codex，然后退出再试一次皮肤入口。
- **更新 Codex 后有些地方变回原样**　可能是客户端改了页面结构。提 Issue 时带一下 Codex 版本、在哪个页面、怎么复现。有截图就更好了，记得把私人内容遮一下。

## 想自己改的话

可以先[克隆仓库](#用-git-安装)，这样改完以后用 `git diff` 就能看到自己改了哪些地方。

如果想先在浏览器里看看，Windows 下双击「预览皮肤.cmd」就行。macOS 和 Linux 下在项目目录运行 `node skin/preview.mjs`，然后打开 `交互预览.html`。

启动器不替换官方安装文件。运行期间会有一个 Node.js 进程，负责给新开的窗口和刷新后的页面补上皮肤，调试连接断开后退出。

MMJ 的侧栏图标主要在 `art/icon-*.svg`，输入框按钮在 `art/solid-*.svg`，25 时的图标和背景放在 `art/n25/`。改主题前可以先看[主题目录说明](themes/README.md)和[乐队主题改动清单](themes/CHECKLIST.md)，里面按页面列出了对应的文件和测试方法。

离线预览的示例聊天写在 `skin/fixture.html`，按钮示例写在 `skin/buttons.html`。直接编辑生成的 HTML，下次生成时会被覆盖。

如果要把新素材一起发到仓库，记得把文件加入 Git。打包脚本主要按 Git 跟踪的文件收集 `art/` 和 `docs/` 下的内容，所以本地能看到的图也要检查一下有没有进压缩包。

改完在项目目录运行 `node skin/preview.mjs`，会重新生成 `交互预览.html` 和 `按钮对照.html`。如果 Codex 已经是从皮肤入口启动的，Windows 下改完样式或图片再双击一次启动文件就能看效果。改了启动脚本或者窗口监听逻辑的话，建议从托盘退出后重新启动。

如果想改某个按钮，先打开 `按钮对照.html` 看各种状态会方便一点。如果要调输入框的间距，建议在交互预览里把「目标」和「队列」都点开看看，再把窗口拉窄试一下。

仓库里的预览测试用的是 Python、Playwright、Pillow 和 Microsoft Edge。平时用皮肤不用装这些。改完代码想跑一下的话，可以在项目目录打开终端，依次执行下面这几条命令。

```powershell
node skin/preview.mjs
python -m pip install playwright pillow
python skin/test-preview.py
python skin/test-rail.py
python skin/test-media.py
```

这几项会检查预览交互、目标和队列的布局，以及换图配置。预览测试会更新 `docs` 里的部分截图。如果还想重新录制 README 里的动图，运行 `python skin/capture-gallery.py`。

## 素材来源

插画、表情包、组合 Logo 和角色语音均来自《世界计划》官方公开素材。

## 开源协议

项目代码采用 [MIT 协议](LICENSE) 开源。

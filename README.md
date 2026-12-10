# Jump Night for Codex

![Codex 世界计划皮肤 Jump Night，MORE MORE JUMP！四周年纪念票](docs/cover.jpg)

平时挺喜欢玩PJSK，比较喜欢 MORE MORE JUMP！正好写代码又经常用 Codex，所以就想着干脆给自己做套 MMJ 的皮肤，想着应该也有别的烤批在用 Codex，就把代码也整理了一下发GitHub。

不过这套皮肤目前还是个半成品，而且我只在 Windows 11 上测过商店版 Codex `26.1201.5006.0`，所以如果你用的版本跟我不一样，可能会有些地方对不上。macOS 和 Linux 也加了启动脚本，目前还没在这两个系统上实机测试。

**[下载正式版](https://github.com/3031637853/codex-jump-night/releases/latest)** · [安装说明](#怎么装) · [界面展示](#界面展示) · [任务通知](#windows-notifications) · [声音和动效](#声音和动效) · [版本更新](#设置和版本更新) · [项目结构](#项目结构) · [换插画和表情包](#换插画和表情包) · [更新和卸载](#更新和卸载) · [常见问题](#遇到问题怎么办)

平时用 Git 的话，建议[直接克隆仓库](#用-git-安装)。新功能和修复会先推到主分支，这样就能随时在原目录更新，不用等下一次 Release。如果平时不用 Git，直接下载上面的正式版就好。

## 界面展示

新聊天和聊天全貌用的是离线预览，里面的对话是我写的例子。插件、资料空间和设置这几张截自 Codex。

### 新聊天

![新聊天页，项目列表在左边，周年插画在输入框上方](docs/home.png)

我把四、五、六周年的官方插画做成了纪念票。在聊天区移动鼠标，票面会跟着倾斜，光会沿着同一个方向扫过插画和票根，照到四叶草印花的时候会更亮一点。点击纪念票就能翻到下一张。票根会跟着插画换颜色，自己放进去的图也可以。到了成员生日，票根也会换成她的名字和应援色。

![点击插画时三张周年图依次切换](docs/album.gif)

### 聊天

![聊天页全貌，包括项目侧栏、消息、表格和带目标的输入框](docs/preview.png)

背景用了四个人的应援色，点阵和两边的光会慢慢动，打字和滚动时也会保持原来的节奏。要是觉得晃，可以在 Windows 的「设置 → 辅助功能 → 视觉效果」里关掉动画效果，皮肤也会跟着减少动效。

上图的输入框左边挂着当前目标。如果还有消息在排队，就会像下面这样往上叠，窗口太窄时再改成整行显示。Codex 中途提问时，目标和队列会单独排在问题框上方，答完就恢复原来的布局。

![两条待发送的消息叠在输入框左上方](docs/queue.png)

聊天记录长了以后，可以点左边的彩色短条，或者按住鼠标上下拖动，跳到前面聊过的地方。当前这条旁边有一颗四角星，方便找到刚才看到哪儿了。

聊天里用 Markdown 写的标题、表格、引用和代码块也改了样式。打开右边的「输出内容」或者分栏看文件时，正文和输入框会一起跟着聊天区居中。

### 表情包

输入框右上角的 MMJ Logo 也能点。我在这里放了 12 张简中表情，每点一次就换一张，过两秒会自己消失。

![连续两次点击队徽，旁边依次弹出不同的表情](docs/logo.gif)

右边有空位的时候，表情会从输入框旁边冒出来。如果开了分栏，旁边放不下，它就会挪到 Logo 上面。

**平时聊天**

![实乃理在输入框右侧](docs/sticker-wide.png)

**右侧分栏打开时**

![遥在队徽上方](docs/sticker-split.png)

新建聊天时，实乃理会来打招呼。如果发出去的消息进了队列，雫就会出来说「放轻松哦」。翻纪念票和点队徽用的是同一组表情，来回点也会接着上一次的顺序换。四个人都配了日服原声，右键点队徽就能[调音量或者静音](#声音和动效)。

<details>
<summary>看看全部 12 张表情包</summary>

![实乃理，加油](art/stickers/09-cheer.png)
![遥](art/stickers/10-stage.png)
![爱莉](art/stickers/11-save.png)
![雫](art/stickers/12-smile.png)

![爱莉，交给我吧](art/stickers/05-start.png)
![雫，放轻松哦](art/stickers/06-wait.png)
![实乃理，嘿嘿](art/stickers/01-done.png)
![实乃理，再来一次](art/stickers/07-retry.png)

![遥，谢谢](art/stickers/03-thanks.png)
![雫，哎呀](art/stickers/04-empty.png)
![遥，一起加油吧](art/stickers/02-welcome.png)
![雫，太好了呢](art/stickers/08-pass.png)

想换掉自动弹出的表情，可以看看[表情配置](#表情和语音怎么配)。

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

项目收起来时是浅橙色的线框文件夹，展开后前盖会打开，颜色也会变成薄荷绿。

![侧栏图标和项目文件夹的展开、收起状态](docs/sidebar-icons.png)

左下角头像上面的彩虹圈会随着剩余额度变短。

![左下角的额度环](docs/quota.png)

点开彩虹圈就能看到用量卡片。这里借用了打歌时的血条，剩多少额度，血条就有多长。把鼠标放到百分比上，还能看到多久以后重置。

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

| 系统 | 压缩包文件名后缀 | 启动方式 |
| --- | --- | --- |
| [Windows](#windows) | Windows.zip | 双击 `启动 Jump Night.cmd` |
| [macOS](#macos) | macOS-Linux.zip | 双击 `mac-start.command` |
| [Linux](#linux) | macOS-Linux.zip | 在皮肤目录运行 `sh linux-start.sh` |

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

打开一条聊天，看到输入框右上角的 **MORE MORE JUMP！** 队徽就说明皮肤加载好了。窗口太矮时队徽会隐藏，可以先把窗口拉高一点。

macOS 和 Linux 的启动脚本还没有实机测试。如果终端提示没有收到调试地址，先完全退出 Codex 再试。部分桌面客户端会屏蔽调试参数，或者使用不同的页面地址。目前脚本支持允许本机调试且页面地址为 `app://-/` 或 `app://codex/` 的客户端。

### 平时怎么用

只要 Codex 还在后台，新开的窗口也会加载皮肤。完全退出或重启电脑后，想继续用皮肤，就按上面对应系统的方式再启动一次。

如果只是想用这套深色配色，可以打开 `theme.txt`，复制整行主题代码，到 Codex 的外观设置里导入。之前自己调过颜色的话，记得先备份。这样用就不用运行启动脚本，也不用开调试端口。

## 声音和动效

右键点击输入框上的 MORE MORE JUMP！队徽，可以分别调整操作音效和角色语音的音量，也可以全部静音。点音符或麦克风可以试听。右上角的四个图标依次控制背景动画、点击特效、自动表情和静音。关掉自动表情以后，仍然可以点队徽查看。

![队徽右键菜单](docs/settings.png)

左键点队徽时，表情会配上对应成员的日语原声。新建聊天、切换周年插画也能听到语音。回复超过 90 秒时，结束后会听到雫说「お疲れさま」。如果几件事紧接着发生，自动语音会跳过，避免打断上一句。

打开菜单、发送消息和等待确认都有提示音。声音文件和日服原始出处见 [art/audio](art/audio/README.md)。

## 设置和版本更新

右键点输入框上的队徽，选择「设置」。在「乐队主题」里，点一下右边的票根，或者按住它往下撕，就会按顺序换到下一张票。目前只有 MORE MORE JUMP！，所以撕完还是她们。以后加入其他组合，切换后会记住上次选的主题。

![乐队主题和可以撕下的票根](docs/band.png)

菜单底部会显示当前版本。想看看有没有更新时，打开「设置 → 版本更新」，点「检查更新」就能和 GitHub 上最新的正式版对比。皮肤不会自动检查，也不会弹窗提醒。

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
│   ├── media.json           插画、表情的播放顺序和事件配置
│   ├── unit.webp            输入框上的队徽
│   └── *.svg                图标、背景和装饰
├── skin/                    启动、换肤、预览和测试代码
│   ├── launch.ps1           Windows 启动脚本
│   ├── launch.mjs           macOS 和 Linux 启动脚本
│   ├── attach.mjs           给已经打开的窗口加载皮肤
│   ├── watch.mjs            在新窗口打开或页面刷新后重新加载
│   ├── style.css            布局、颜色和动画
│   ├── style.mjs            读取素材、识别界面元素和处理交互
│   ├── release.mjs          手动查询 GitHub 正式版
│   ├── preview.mjs          生成交互预览和按钮对照
│   └── package.py           打包两个平台的发布文件
├── docs/                    README 用的截图、封面和动图
├── README.md
└── LICENSE
~~~

想换图一般只要改 `art/`。例如，替换 `docs/home.png` 只会改变这篇说明里的截图，要换新聊天页的插画，应该把图放进 `art/albums/`。

## 换插画和表情包

把图片放进下面两个文件夹就行，文件名可以用中文。默认按文件名循环，想自己排顺序的话，可以在前面加上 01、02、03。

- [art/albums](art/albums) 里的图会出现在新聊天页，点一下就能换图。横图比较合适，卡片会按 16∶9 居中裁切。
- [art/stickers](art/stickers) 里的图会在点击队徽或翻纪念票时轮流出现，建议用透明背景的图。

两个文件夹都支持 PNG、JPG、WebP、GIF 和 AVIF，只读取直接放在里面的图片。改完以后，Windows 下再双击一次「启动 Jump Night.cmd」就能重新加载，macOS 和 Linux 下完全退出后再用启动脚本打开。如果想在离线预览里看新图，Windows 下双击「预览皮肤.cmd」，其他系统运行 `node skin/preview.mjs` 重新生成。

### 再加一张插画

比如把 `04-夏日演出.webp` 放进 `art/albums/`，重新加载后，在新聊天页点票面就能翻到它。保留默认的三张图并按顺序播放时，它会排在第四张。新增插画的票根按文件顺序编号，颜色会跟着画面变化。

原来的三张周年图按文件名识别，所以票根分别写着 04、05、06。想保留周年标记和画师名，就保留原文件名。自己加的普通插画会显示 `NO.` 和序号。

**设置里的乐队票面单独指定。** 目前 MMJ 用的是 `art/albums/01-four.webp`。如果想换成刚加的夏日演出，又想保留原来的周年图，在源码 `skin/style.mjs` 里找到 `bands`，把 MMJ 的 `cover` 改成 `04-夏日演出.webp`。往插画目录加图只会扩充新聊天的图库，不会新增乐队。

### 表情和语音怎么配

如果想随机播放，用记事本打开 [art/media.json](art/media.json)，把对应的 `cycle` 改成 `random`。其中 `albums` 管新聊天的插画，`stickers` 管点队徽时出现的表情。两边可以分开设置，随机时会把这一轮放完再重新打乱。

比如把 `好耶.png` 放进 `art/stickers/`，重新加载以后，点队徽或者翻纪念票就有机会看到它。只想把它加入轮播的话，到这里就可以了。

自动弹出的表情可以单独指定。比如想在回复结束时显示「好耶.png」，就把 `events` 里的 `"done": "01-done.png"` 改成 `"done": "好耶.png"`。不想在某个时候弹表情，就把对应的文件名改成 `""`。

| 什么时候显示 | 配置项 | 默认图片 |
| --- | --- | --- |
| 开始回复 | `start` | `05-start.png` |
| 消息排队 | `wait` | `06-wait.png` |
| 回复结束 | `done` | `01-done.png` |
| 点击重试 | `retry` | `07-retry.png` |
| 给回复点赞 | `thanks` | `03-thanks.png` |
| 搜索没有结果 | `empty` | `04-empty.png` |
| 平时新建聊天（实乃理生日当天也用这张） | `cheer` | `09-cheer.png` |
| 遥生日当天新建聊天 | `stage` | `10-stage.png` |
| 添加消息书签，或爱莉生日当天新建聊天 | `save` | `11-save.png` |
| 雫生日当天新建聊天 | `smile` | `12-smile.png` |

假如我想让周年图按顺序翻，点队徽的时候随机出表情，回复结束时换成雫的「太好了呢」，另外搜索不到东西的时候就不用弹了。那整份 `art/media.json` 就可以这么写，里面用的都是自带的图片。

```json
{
  "albums": "cycle",
  "stickers": "random",
  "events": {
    "start": "05-start.png",
    "wait": "06-wait.png",
    "done": "08-pass.png",
    "retry": "07-retry.png",
    "thanks": "03-thanks.png",
    "empty": "",
    "cheer": "09-cheer.png",
    "stage": "10-stage.png",
    "save": "11-save.png",
    "smile": "12-smile.png"
  }
}
```

如果不想自动弹表情，把整段 `"events": { ... }` 换成 `"events": {}` 就行。点队徽会从整个表情文件夹里选图，所以关掉自动弹出以后，那几张图也还能点出来。只想临时关掉的话，右键点队徽就能设置。

图片和语音可以分开换。新增表情时，即使在旁边放一个同名 MP3，也不会自动配音。想替换现有声音，先在 [声音列表](art/audio/README.md) 找到对应的文件，再用同名 MP3 替换 `art/audio/` 里的那一份。想给新表情单独配音，还需要改 `skin/style.mjs` 里的音频加载列表和 `show()` 的对应关系。

改文件名时记得把扩展名也写上。比如把 `01-done.png` 换成了同名的 WebP，就得把配置里的文件名一起改成 `01-done.webp`。如果只想换掉某一张，直接用相同格式、相同文件名的图片替换最省事。

## 更新和卸载

**用 Git 安装的**，在皮肤目录打开终端，运行 `git pull --ff-only`。如果自己改过配置或素材，可以先用 `git status` 看看。遇到 Git 提示本地修改会被覆盖，先保存好自己的改动再更新。

**下载压缩包的**，去 [Releases](https://github.com/3031637853/codex-jump-night/releases/latest) 下载新版，或者重新下载[主分支 ZIP](https://github.com/3031637853/codex-jump-night/archive/refs/heads/main.zip)。把新包解压到旧版旁边，留着旧版方便换回去。如果你加过自己的图，就把它们从旧版的 `art/albums` 和 `art/stickers` 复制过去。改过 `art/media.json` 的话，也记得把自己的配置带过去。

等正在跑的任务结束，完全退出 Codex，再用新版的启动文件打开。如果换了目录，记得把桌面快捷方式也改到新目录。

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

侧栏图标主要在 `art/icon-*.svg`，输入框按钮在 `art/solid-*.svg`。替换原图时可以沿用文件名。如果另起了名字，记得在 `skin/style.css` 或 `skin/style.mjs` 里一起改引用。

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

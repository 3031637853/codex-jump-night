# 插画、表情和语音配置

设置窗口和手动编辑共用 [media.json](media.json)。如果电脑上有多个版本，右键输入框的队徽，进入「设置 → 纪念票」，点文件夹图标就能打开当前使用的目录。

[配置字段](#字段) · [触发场景](#触发场景) · [语音绑定](#语音绑定) · [示例](#示例) · [给 AI 的修改步骤](#给-ai-的修改步骤) · [音频来源](#音频来源)

## 目录结构

```text
art/
├── README.md      本文
├── media.json     播放顺序、轮播名单、触发场景和语音绑定
├── albums/        新聊天页的纪念票插画
├── stickers/      表情包
├── audio/         角色语音和操作音效
├── unit.webp      MMJ 队徽
└── *.svg          界面图标、背景和装饰
```

自带素材和自己添加的素材放在一起。列表只读取各目录的第一层。文件名可以用中文，配置里直接写文件名，不加路径。

| 文件位置 | 配置里怎么写 | 用途 |
| --- | --- | --- |
| `albums/夏日.webp` | `夏日.webp` | 票面会居中裁切，建议用横图 |
| `stickers/好耶.png` | `好耶.png` | 建议用透明背景 |
| `audio/成功.mp3` | `成功` | 语音和音效省略扩展名 |

图片支持 PNG、JPG、JPEG、WebP、GIF 和 AVIF。只想加一张图时，先放进文件夹，再切回设置。如果之前指定过轮播名单，还需要点一下新图把它选上。设置页乐队票面的封面由 [theme.json](../themes/mmj/theme.json) 的 cover 指定。

## 字段

MMJ 沿用早期版本的顶层字段。25 时的个人选择写在 themes.n25 下，例如 `{"themes":{"n25":{"art":["n25-anniversary.webp","n25-quartet.png"]}}}`。修改时只合并需要的字段，保留同文件中的其他配置。恢复默认选择会清除对应名单，重新采用乐队默认值。

| 字段 | 类型 | 含义 |
| --- | --- | --- |
| albums | 字符串 | 插画播放方式。cycle 顺序播放，random 每轮打乱一次。省略时按顺序。 |
| stickers | 字符串 | 表情轮播方式，取值同上。与自动触发场景相互独立。 |
| art | 字符串数组，可省略 | 指定插画名单和顺序。省略时 MMJ 跟随 albums 文件夹，跳过其他主题自带的图。25 时默认读取 [albumFiles](../themes/n25/theme.json)。空数组隐藏新聊天纪念票。 |
| pool | 字符串数组，可省略 | 点击队徽和切换纪念票共用这份名单。MMJ 默认读取 stickers 目录并跳过其他乐队的内置表情。25 时默认使用 [defaultPool](../themes/n25/theme.json) 中的 20 张。显式名单可以跨组混选，空数组会停止轮播。 |
| events | 对象 | 把场景键映射到表情文件名。值为 `""` 时关闭该场景。25 时会用乐队默认值补齐省略的键。 |
| voices | 对象 | 表情文件名对应语音 ID，跨乐队共享。空字符串表示静音，删除键恢复自动匹配。 |
| audio | 对象，可省略 | 全局音频重定向，例如 {"done":"成功"}。旧版迁移遇到同名文件时可能用到。只给某张表情换语音时改 voices。 |
| themes | 对象，可省略 | 用于其他内置乐队，按乐队 ID 存 art、pool、albums、stickers、events。MMJ 直接使用顶层，不要另写 themes.mmj。 |

文件夹按名称自然排序，数字 2 在 10 前。指定名单会去重并跳过找不到的文件，如果非空名单全部失效，就退回该乐队的默认选择。手动勾选或排序后，新增文件仍会出现在列表里，需要勾选才会加入轮播。删除名单键或点右上角的还原按钮即可恢复默认选择。

## 触发场景

`events` 决定什么时候自动弹出哪张表情，和队徽轮播名单 `pool` 分开。下面是随包配置。

| 键 | 触发场景 | MORE MORE JUMP！ | 25点，Nightcord见。 |
| --- | --- | --- | --- |
| start | 开始任务 | 05-start.png | 22-mafuyu_together.png |
| wait | 消息进入队列 | 06-wait.png | 25-kanade_wait.png |
| steer | 回复过程中发送的引导消息出现在对话里 | 02-welcome.png | 28-mizuki_effort.png |
| done | 回复完成 | 01-done.png | 26-mafuyu_glad.png |
| retry | 重试 | 07-retry.png | 29-kanade_cheer.png |
| thanks | 点赞 | 03-thanks.png | 33-kanade_thanks.png |
| empty | 搜索没有结果 | 04-empty.png | 37-kanade_hmm.png |
| cheer | 新建聊天 | 09-cheer.png | 21-kanade_welcome.png |
| stage | 遥生日当天新建聊天 | 10-stage.png | — |
| save | 添加书签，MMJ 也用于爱莉生日 | 11-save.png | 23-ena_impressed.png |
| smile | 雫生日当天新建聊天 | 12-smile.png | — |

例如把 `themes.n25.events.wait` 改成 `""`，消息排队时就不会弹表情。删除这个键，或在「触发场景 → 加入队列」里选「恢复默认」，会重新显示奏的「再等我一下」。MMJ 的事件仍由顶层 `events` 指定，删除其中的键会关闭对应场景。单独把 `pool` 设为 `[]` 不会关闭自动表情。

## 语音绑定

把 MP3 放进 [audio](audio/)，在「设置 → 表情与语音」中点表情下面的声音名称，就能逐条试听并选择。也可以直接编辑 `voices`，用表情文件名作为键、音频名作为值。同一张表情在不同乐队中共用这段声音。

例如，`"好耶.png": "成功"` 会播放 `audio/成功.mp3`。值为 `""` 时静音，删除该键后恢复自动匹配。内置编号表情通常按文件名中的英文标识匹配，自定义图片建议明确绑定。

任务耗时达到 90 秒时，如果仍使用默认完成表情且没有手动指定语音，MMJ 会换成雫的「太好了呢」（08-pass.png），25 时会换成真冬的「游戏通关了呢」（30-mafuyu_clear.png）。给默认完成表情指定语音或静音，长任务就会保留原表情和你的选择。

`tap`、`menu`、`send`、`notice`、`back` 和 `switch_<主题 ID>` 是操作音效。撕下票根时按即将切换到的主题选音，例如换到 25 时会播放 `switch_n25.mp3`。这些声音的音量和静音都在队徽右键菜单里调。

## 示例

假设已放入 stickers/好耶.png 和 audio/成功.mp3。若只想让完成任务时弹出这张图并播放声音，分别合并 events.done 和 voices["好耶.png"] 就够了。下面同时演示如何限制插画与表情的轮播范围。

```json
{
  "albums": "cycle",
  "art": ["01-four.webp", "03-six.webp"],
  "stickers": "random",
  "pool": ["03-thanks.png", "好耶.png"],
  "events": {"done": "好耶.png", "wait": ""},
  "voices": {"好耶.png": "成功", "03-thanks.png": ""}
}
```

### 只用自带素材

假如我想让周年图按顺序翻，点队徽的时候随机出表情，回复结束时换成雫的「太好了呢」，另外搜索不到东西的时候就不用弹了。那整份 `art/media.json` 就可以这么写，里面用的都是自带的图片。

```json
{
  "albums": "cycle",
  "stickers": "random",
  "events": {
    "start": "05-start.png",
    "wait": "06-wait.png",
    "steer": "02-welcome.png",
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

## 给 AI 的修改步骤

1. 读取现有 media.json，并列出本次涉及的素材目录。确认文件名、扩展名和大小写。不要把下方示例整体写回。
2. 只合并用户指定的字段。保留其他事件、语音、乐队和未知字段。如果只是追加一张图，先确认当前名单是否跟随文件夹，避免把其他图片挤掉。
3. 用 UTF-8 无 BOM 保存标准 JSON，不加注释或尾逗号。建议先在临时文件中解析并核对引用，成功后替换原文件。发现原文件无法解析时先保留内容，避免用空配置覆盖。
4. 重新打开素材页核对。新增、删除和改名会在打开素材页或窗口重新获得焦点时读取。同名替换图片或 MP3 后，重新加载皮肤可以清掉旧缓存。离线预览需要运行 node skin/preview.mjs 重新生成。
5. 如果重命名或删除文件，检查所有引用，包括数组成员、事件值、voices 的键和值、audio 的值，以及乐队票面的 cover。不要自行删除其他乐队还在用的文件。

## 音频来源

表情来自国服，日语台词按同一张表情的日服原文选取。剧情定位参考 [Moesekai 剧情搜索](https://pjsk.moe/ja-jp/story-search/)，音频取自 [Sekai Viewer 日服资源镜像](https://storage.sekai.best/sekai-jp-assets/)。点语音名可听原始录音，最后一列标明皮肤用到的部分。素材编号后面的英文名对应同名 MP3。

### MORE MORE JUMP！

| 文件 | 表情 | 日语台词 | 语音 | 片段（秒） |
| --- | --- | --- | --- | --- |
| 01-done.png | 实乃理：嘿嘿 | えへへ | [done](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_17_01/voice_ev_idol_03_01_56_05.mp3) | 完整 |
| 02-welcome.png | 遥：交给我吧 | 任せてください | [welcome](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_133_07/voice_ev_idol_17_07_12_06.mp3) | 0.74–2.003 |
| 03-thanks.png | 遥：谢谢 | ありがとう | [thanks](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_73_04/voice_ev_idol_10_04_44_06b.mp3) | 完整 |
| 04-empty.png | 雫：哎呀…… | あら... | [empty](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_60_05/voice_ev_shuffle_20_05_39_08.mp3) | 完整 |
| 05-start.png | 爱莉：交给我吧！ | 任せなさい！ | [start](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/wl_idol_02_06/voice_ev_wl_idol_02_06_08_07.mp3) | 0.79–2.24 |
| 06-wait.png | 雫：一起加油吧 | がんばりましょう | [wait](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_85_04/voice_ev_idol_12_04_87_08.mp3) | 完整 |
| 07-retry.png | 实乃理：再来一次！ | もう1回！ | [retry](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_67_05/voice_ev_idol_09_05_08_05.mp3) | 0.79–1.955 |
| 08-pass.png | 雫：太好了呢 | よかったわ | [pass](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_156_08/voice_ev_shuffle_54_08_69_08.mp3) | 1.46–2.848 |
| 09-cheer.png | 实乃理：一起加油吧！ | がんばろう！ | [cheer](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/wl_idol_01_10/voice_ev_wl_idol_01_10_47_05.mp3) | 完整 |
| 10-stage.png | 遥：能做到哦！ | できるよ！ | [stage](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_190_07/voice_ev_idol_24_07_176_06.mp3) | 完整 |
| 11-save.png | 爱莉：不错嘛！ | やるじゃない！ | [save](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_67_07/voice_ev_idol_09_07_47_07.mp3) | 完整 |
| 12-smile.png | 雫：呵呵呵 | ふふっ | [smile](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_23_08/voice_ev_idol_04_08_36_08.mp3) | 完整 |
| 13-surprise.png | 实乃理：锵锵～！ | じゃじゃ～ん！ | [surprise](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_132_05/voice_ev_shuffle_45_05_16_05.mp3) | 完整 |
| 14-cute.png | 遥：好可爱……！ | かわいい...！ | [cute](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_23_08/voice_ev_idol_04_08_35_06.mp3) | 完整 |
| 15-hello.png | 爱莉：请多关照！ | よろしくね！ | [hello](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_92_06/voice_ev_idol_13_06_27_07.mp3) | 0.47–1.634 |
| 16-sorry.png | 雫：对不起 | ごめんなさい | [sorry](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_11_05/voice_ev_idol_02_05_18_08.mp3) | 完整 |
| 17-grateful.png | 实乃理：谢谢！ | ありがとう | [grateful](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_98_07/voice_ev_idol_14_07_101_05.mp3) | 完整 |
| 18-relief.png | 遥：太好了……！ | よかった…！ | [relief](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_142_02/voice_ev_shuffle_48_02_24_06.mp3) | 完整 |
| 19-offer.png | 爱莉：给，拿好！ | はいどうぞ！ | [offer](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_45_06/voice_ev_shuffle_15_05_44_07.mp3) | 0–1.32 |
| 20-encourage.png | 爱莉：加油啊 | 頑張りなさい | [encourage](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_151_06/voice_ev_idol_19_06_52_07.mp3) | 1.18–2.27 |

### 25点，Nightcord见。

每人 5 张，点击表情名可以查看对应的国服原图。日语台词按[日服表情表](https://github.com/Sekai-World/sekai-master-db-diff/blob/main/stamps.json)核对同编号表情。

| 文件 | 表情 | 日语台词 | 语音 | 片段（秒） |
| --- | --- | --- | --- | --- |
| 21-kanade_welcome.png | [奏：欢迎回来](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0915/stamp0915.png) | おかえり | [kanade_welcome](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_123_07/voice_ev_shuffle_43_07_59_17.mp3) | 1.79–末尾 |
| 22-mafuyu_together.png | [真冬：一起加油吧！](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0202/stamp0202.png) | いっしょにがんばろうね！ | [mafuyu_together](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_141_02/voice_ev_shuffle_47_02_25_18.mp3) | 完整 |
| 23-ena_impressed.png | [绘名：还挺行的嘛](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0454/stamp0454.png) | やるじゃん | [ena_impressed](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_29_07/voice_sc_ev_shuffle_09_07_74_19.mp3) | 0–1.08 |
| 24-mizuki_home.png | [瑞希：我回来了！](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0918/stamp0918.png) | ただいま！ | [mizuki_home](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_19_01/voice_ev_night_03_01_52_20.mp3) | 完整 |
| 25-kanade_wait.png | [奏：再等我一下](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0884/stamp0884.png) | 待ってて | [kanade_wait](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_189_01/voice_ev_shuffle_59_01_20_17.mp3) | 1.323979–末尾 |
| 26-mafuyu_glad.png | [真冬：太好了！](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0206/stamp0206.png) | よかったね！ | [mafuyu_glad](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_189_03/voice_ev_shuffle_59_03_58_18.mp3) | 0.89–末尾 |
| 27-ena_hello.png | [绘名：请多关照♪](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0210/stamp0210.png) | よろしく♪ | [ena_hello](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_150_06/voice_ev_night_19_06_71_19.mp3) | 完整 |
| 28-mizuki_effort.png | [瑞希：我会继续加油的](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0829/stamp0829.png) | 頑張ってみるよ | [mizuki_effort](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_117_08/voice_ev_shuffle_41_08_92_20.mp3) | 1.09–末尾 |
| 29-kanade_cheer.png | [奏：加油啊](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0191/stamp0191.png) | がんばって | [kanade_cheer](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_139_07/voice_ev_shuffle_46_07_04_17.mp3) | 完整 |
| 30-mafuyu_clear.png | [真冬：游戏通关了呢](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0929/stamp0929.png) | ゲームクリアだね | [mafuyu_clear](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_189_07/voice_ev_shuffle_59_07_100_18.mp3) | 1.8–末尾 |
| 31-ena_sleep.png | [绘名：再睡5分钟……](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0736/stamp0736.png) | あと５分… | [ena_sleep](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_127_04/voice_ev_night_16_04_01_19.mp3) | 1.153146–2.535 |
| 32-mizuki_cute.png | [瑞希：很可爱吧？](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0230/stamp0230.png) | かわいいでしょ？ | [mizuki_cute](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_29_06/voice_sc_ev_shuffle_09_06_35_20.mp3) | 2.765–末尾 |
| 33-kanade_thanks.png | [奏：谢谢](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0196/stamp0196.png) | ありがとう | [kanade_thanks](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_02_05/voice_ev_night_01_5_55_17.mp3) | 完整 |
| 34-mafuyu_unsure.png | [真冬：我不太明白](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0422/stamp0422.png) | よくわからない | [mafuyu_unsure](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_39_02/voice_ev_night_06_02_26_18.mp3) | 完整 |
| 35-ena_happy.png | [绘名：……好开心](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0925/stamp0925.png) | …楽しい | [ena_happy](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_184_07/voice_ev_night_23_07_42_19.mp3) | 0–1.15 |
| 36-mizuki_laugh.png | [瑞希：呵呵呵](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0224/stamp0224.png) | ふふっ | [mizuki_laugh](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_206_04/voice_ev_shuffle_63_04_60_20.mp3) | 完整 |
| 37-kanade_hmm.png | [奏：唔……](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0769/stamp0769.png) | うーん… | [kanade_hmm](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/wl_night_02_09/voice_ev_wl_night_02_09_26_17.mp3) | 完整 |
| 38-mafuyu_sorry.png | [真冬：对不起](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0208/stamp0208.png) | ごめんなさい | [mafuyu_sorry](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/wl_night_01_02/voice_ev_wl_night_01_02_03_18.mp3) | 完整 |
| 39-ena_bye.png | [绘名：下次见～](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0218/stamp0218.png) | またね～ | [ena_bye](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_63_08/voice_ev_shuffle_21_08_48_19.mp3) | 完整 |
| 40-mizuki_happy.png | [瑞希：我真的很开心哦](https://storage.sekai.best/sekai-cn-assets/stamp/stamp0552/stamp0552.png) | 楽しいよ　すごく | [mizuki_happy](https://storage.sekai.best/sekai-jp-assets/sound/scenario/voice/event_68_08/voice_ev_night_10_08_121_20.mp3) | 2.08–末尾 |

### 操作音效

| 文件 | 原始音频 | 片段（秒） |
|---|---|---|
| tap | [SE_AREA_TOUCH](https://storage.sekai.best/sekai-jp-assets/sound/menu/menu_common/SE_AREA_TOUCH.mp3) | 0–0.24 |
| menu | [SE_SUBWINDOW_OPEN](https://storage.sekai.best/sekai-jp-assets/sound/menu/menu_common/SE_SUBWINDOW_OPEN.mp3) | 0–0.30 |
| send | [SE_DECIDE1_old2](https://storage.sekai.best/sekai-jp-assets/sound/menu/menu_common/SE_DECIDE1_old2.mp3) | 0–0.31 |
| notice | [SE_UI_CHOICES_DECIDE](https://storage.sekai.best/sekai-jp-assets/sound/menu/menu_common/SE_UI_CHOICES_DECIDE.mp3) | 0–1.48 |
| back | [SE_CANCEL_old2](https://storage.sekai.best/sekai-jp-assets/sound/menu/menu_common/SE_CANCEL_old2.mp3) | 0–0.28 |
| switch_mmj | [se00807](https://storage.sekai.best/sekai-jp-assets/sound/scenario/se/se_pack00001/se00807.mp3) ＋ [SE_PLA_MOREMORE](https://storage.sekai.best/sekai-jp-assets/sound/menu/menu_common/SE_PLA_MOREMORE.mp3) | 纸声从 0.017 起，叠加入场音的前 0.66 秒 |
| switch_n25 | [se00807](https://storage.sekai.best/sekai-jp-assets/sound/scenario/se/se_pack00001/se00807.mp3) ＋ [SE_PLA_NIGHTCODE](https://storage.sekai.best/sekai-jp-assets/sound/menu/menu_common/SE_PLA_NIGHTCODE.mp3) | 纸声从 0.017 起，叠加入场音的前 0.66 秒 |

两条切换音都为这套皮肤混制，入场音从撕票后约 0.23 秒开始，随新票出现逐渐淡出。

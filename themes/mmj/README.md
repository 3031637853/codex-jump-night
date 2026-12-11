# MMJ 随包主题

修改个人轮播、事件和配音时请读 [art/README.md](../../art/README.md)。这里的 theme.json 定义随包默认值，目录名 mmj 就是稳定 ID。MMJ 固定排在第一位，请保留目录名。

| 键 | 含义 |
| --- | --- |
| name | 设置里显示的组合名 |
| cover | 乐队设置页票面，引用 art/albums 下的内置文件，带扩展名 |
| logo | 队徽，相对于 art 的文件名 |
| accent | CSS 颜色，控制选中状态等强调色 |
| order | 可选数字，其他组合按此排序，默认 99，MMJ 始终优先 |

所有轮播名单、事件和语音绑定都写在 [art/media.json](../../art/media.json)。这里的 cover 只决定设置页票面。背景、配色和专属样式写在 theme.css，用 html[data-jn-band="mmj"] 限定范围。共享布局在 skin/style.css。

个人核心偏好 preferences.json 放在 Windows 的 %APPDATA%\JumpNight、macOS 的 ~/Library/Application Support/JumpNight 或 Linux 的 XDG_CONFIG_HOME/jump-night。schema 固定为整数 1，band 是当前乐队 ID，updates 是是否每日检查更新的布尔值。省略时默认 MMJ 并开启检查。不要在这里另存素材配置。

# 配置入口

修改个人设置或默认素材时，先读 [art/README.md](../art/README.md) 和 [乐队默认值](../themes/mmj/README.md)。

加入下一套随包主题时，按[主题接入说明](../themes/README.md)准备素材并验证切换。共享布局和事件监听保留一份，乐队切换只替换主题样式表并刷新素材名单。

本目录的 legacy.json 只供升级工具使用。顶层键是旧版的主次版本，例如 0.2。files 以 art 下的相对路径为键，值是该版本发布时的 Git blob SHA-1。media 保存该版本的原始 media.json。迁移器据此识别用户新增、替换的文件及改过的设置。

不要用当前素材重新计算旧版记录。新增迁移支持时从对应发布提交读取原始值，保留历史条目，在 upgrade.mjs 注册适配器，并运行 node skin/test-upgrade.mjs。日常配置不需要修改这些文件。

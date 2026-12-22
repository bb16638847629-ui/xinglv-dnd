# 行旅 · Xinglv

一款面向线下 D&D 玩家的中文安卓角色卡。用手机看状态、查法术、记资源，拿起桌上的实体骰完成判定。

[下载安卓安装包](https://github.com/bb16638847629-ui/xinglv-dnd/releases/latest/download/Xinglv.apk) · [版本说明](https://github.com/bb16638847629-ui/xinglv-dnd/releases/latest) · [离线网页版](https://github.com/bb16638847629-ui/xinglv-dnd/releases/latest/download/Xinglv.html)

![选择职业、追踪状态和查看施法提示](demo/行旅0.4预览.png)

## 安装与更新

从本仓库 **Releases** 的最新正式版下载 `Xinglv.apk`。支持 Android 8.0 及以上，需使用较新的 Android System WebView。首次安装或从 0.4 升级时请手动安装，保留旧应用。建议提前导出角色卡。

从 0.5.0 开始，点击「我的角色 → 检查更新」，或从角色档案进入「应用更新」。可选择每天首次打开时检查，默认关闭。确认下载后，行旅校验文件大小、SHA-256、应用包名、版本号及签名。安装由 Android 系统确认。若系统要求允许行旅安装应用，授权后返回再点「安装更新」。

角色数据保存在本机。检查更新会访问 GitHub Releases 获取版本信息，不发送角色数据。断网时仍可使用本地角色卡。卸载或清除应用数据前，请务必先导出。

## 跑团功能

- 12 个职业模板，1–20 级升级、生命骰、短休和长休。
- 法术书可切换 2014 与 2024 版公开法表，按环阶、用途和学派筛选。支持自定义分组、编辑和导入扩展。
- 武器和法术给出攻击检定、伤害骰或豁免提示。生命、专注、物品及法术位按角色分别记录。
- 单职业模板与中文速查简化了部分规则。多职业、非公开扩展和复杂特性需要玩家自行裁定。

[角色卡模板](demo/角色卡模板.json) · [法术扩展包模板](demo/法术扩展包模板.json) · [资料来源与许可](NOTICE.md)

## 本地构建

使用 Node.js 20 或更高版本运行 `node build.mjs`，生成单文件网页版 `demo/行旅.html`。网页版可离线使用，更新安装功能只在安卓客户端提供。

在 Windows PowerShell 7.4+ 中运行 `./pack.ps1 -Repository 'owner/xinglv-dnd'` 构建 APK 并测试。准备以下本地依赖，均不进入源码仓库。

- JDK 17 放在 `qa/tools/jdk17.0.21_1`，Android Build Tools 35 对应 `qa/tools/android-15`，Android 35 的 android.jar 放在 `qa/tools/android-35`。
- 签名文件为 `qa/apk/demo.keystore`，别名 demo。通过环境变量 `XINGLV_STORE_PASSWORD` 提供密码。独立构建应使用自己的签名，无法覆盖安装另一个签名的版本。
- 指定仓库构建后，正式版的两个必要附件为 `qa/release/Xinglv.apk` 与 `qa/release/update.json`。新版本必须递增清单中的 versionCode，并将 versionName 设为三段版本号。发布标签为 v 加 versionName。请先将两个附件上传至同一草稿，再发布为最新正式版。
- 未指定仓库的本地构建，首次检查更新时可填入发布仓库名。正式发布的客户端使用构建时固定的仓库。

本项目与 Wizards of the Coast 无隶属关系。中文说明为非官方改编。

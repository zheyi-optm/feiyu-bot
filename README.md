# 肥鱼 · GitHub Pages 下载页（M6）

这是一个**纯静态**介绍/下载页：`index.html`、`styles.css`、`app.js`、`assets/`、`feiyu.apk`、`version.json`。没有构建步骤，没有外部字体、CDN、统计或追踪脚本。

## 当前发布

- 仓库：`https://github.com/zheyi-optm/feiyu-bot`（`main` 分支根目录）
- 下载页：**`https://zheyi-optm.github.io/feiyu-bot/`**（2027-01-01 已开启 Pages 并上线）
- APK：`https://zheyi-optm.github.io/feiyu-bot/feiyu.apk`
- 本次更新为壳 **v1.0.2**（2027-01-02：应用内检查更新 + 沿用 v1.0.1 补齐的 M6 附件 `.gif/.json/.csv` 文件选择类型；656,926 字节，版本信息以 `version.json` 为准）。线上若仍是 v1.0.0，重新上传 `feiyu.apk`、`version.json`、`index.html`（以及本 README）后生效；**首次升级到带应用内检查更新的版本仍需手动覆盖安装一次**。

## 发布到 GitHub Pages

1. 在 GitHub 建仓库（例如 `feiyu`），把 **本目录里的文件** 放到仓库根（或你选定的 Pages 发布目录，例如 `/docs`）：`index.html`、`styles.css`、`app.js`、`assets/`、`feiyu.apk`、`version.json`、`.nojekyll`。
2. 仓库 Settings → Pages：选择对应分支/目录，保存。
3. 等 Pages 构建完成，打开 `https://<你的用户名>.github.io/<仓库名>/`，确认 APK 下载按钮可下载、页面截图加载正常。（当前仓库已按此开启。）
4. “版本更新”就是替换新的 `feiyu.apk` 和 `version.json`（同一目录、同一 commit）；`version.json` 里的 `size` / `sha256` / `signerSha256` / `notes` 由 `android/build.ps1` 自动生成。**必须同时上传 APK 和 `version.json`**：旧的/未更新的 `version.json` 会让应用内检查看不到新版，或指向旧安装包。`versionCode` 必须递增。

## 绝对不要上传

- `android/keystore/`（尤其 `feiyu.jks` 与 `signing.properties`；签名私钥/密码只保存在制作者电脑并单独备份）
- `.feiyu/`（访问令牌）
- `fish/`（鱼工作区/聊天/记忆/日记）
- `backups/`、`logs/`、`exports/`、`tmp/`

当前 `site/` 目录只包含落地页、截图、图标和**已签名的 APK**；APK 里只有壳和连接说明页，不包含访问令牌、鱼数据或网页源码。

本地预览（上传 GitHub 前可以先看）：在工作区运行 `node tools/m6-site-serve.mjs`，打开 `http://127.0.0.1:8140/`。这个预览服务器只绑定本机回环地址，不对外开放。

## 页面说明

- 主按钮是相对链接 `./feiyu.apk`，下载文件名 `feiyu.apk`。
- “打开网页版”只做一次顶层跳转：输入 `https://…` 后跳到用户自己的电脑页面。GitHub 静态页本身不连接电脑、不读 fish 数据、不提供实时聊天。
- 截图来自本机 390×844 的真实页面（测试鱼数据）；为演示只隐藏了名称里的“（M1 测试鱼）”测试后缀，未改动任何功能或数据。截图的页面/文件在电脑上，APK 中没有。
- 图标、默认鱼头像来自用户提供的参考图。**公开/商业发布前请确认参考图的再分发权利**；说明见 `../plugin/icon.SOURCE.md` 和 `../plugin/web/assets/README.md`。
- **应用内检查更新（v1.0.2 起）**：壳冷启动约 1.8 秒后自动请求本目录的 `version.json`（`https://zheyi-optm.github.io/feiyu-bot/version.json`），用 `versionCode`（缺失时回退 `versionName`）与已安装版本比较；有新版时弹原生对话框显示版本/大小/更新说明，点“更新”用系统浏览器打开 `version.json` 的 `apk` 链接（当前 `feiyu.apk`），下载后由系统安装器覆盖安装（同签名）。不静默安装、不申请安装权限。连接/离线页底部和 APK 内网页“设置 → 手机壳（APK）”也有“检查更新”。旧版 v1.0.0/v1.0.1 没有此功能，仍需手动更新一次。自动检查在无网络或 GitHub Pages 不可达时静默；手动检查会提示失败。
- 更新清单和下载地址写死在 `android/src/com/feiyu/app/MainActivity.java` 的 `UPDATE_MANIFEST_URL`（当前仓库/域名）；若以后换仓库或域名，必须同步改它并重新构建壳。下载链接只接受同主机/同端口/同目录的 HTTPS 地址；清单字段 `apk` 为相对路径或同目录绝对地址。
- 2027-01-01 首次上线时，手机端曾出现“页面和 PNG 图标已显示、4 张截图暂时空白，重连/刷新后恢复”。已核对：GitHub Pages 对 `/assets/screenshots/*.webp` 返回 `200 image/webp`，远端字节与本地逐字节一致，图片本身可正常解码；文件没有丢。刚开启 Pages、刚上传后若遇到同样情况，先确认 Actions 的 Pages 构建完成，再刷新/重新连接（必要时换网络）；若仍不显示，再检查浏览器是否支持 WebP。

## 构建与重新生成

```powershell
# 1) 生成 Android 图标/启动图（可选，图标不变时不用跑）
python android/scripts/make_res_icons.py
# 2) 构建、签名并更新 site/feiyu.apk + site/version.json
powershell -NoProfile -ExecutionPolicy Bypass -File android/build.ps1
# 3) 更新截图/图标素材（截图先由 tmp/m6-capture-landing.mjs 重新拍）
python android/scripts/make_site_assets.py
```

构建环境：JDK 17（`E:\AndroidSDK\jdk17`）、Android SDK（`E:\AndroidSDK`，build-tools 34.0.0 / platforms;android-34）、Python + Pillow。签名文件默认在 `android/keystore/feiyu.jks`，配置在同目录 `signing.properties`（**本地生成，不随站点发布**）。`python` 路径可用环境变量 `FEIYU_PYTHON` 指定。

# ZKit

简体中文 · [English](README.en.md) · [下载最新版本](https://github.com/zhixixi/ZKit/releases/latest) · [MIT](LICENSE)

Windows 和 macOS 上的离线开发者工具箱。按 ⌘ K 或 Ctrl K 搜索，回车打开第一个匹配项。输入后自动处理，⌘ Enter 或 Ctrl Enter 可重新生成。点右上角星标收藏当前工具，点左上角星标筛选收藏。

## 下载与更新

- **macOS · Apple 芯片** 下载 `.dmg`，将 ZKit 拖入「应用程序」后打开。请勿从只读磁盘映像运行更新。
- **Windows · x64** 下载并运行 `.exe`。需要 WebView2。
- 从 0.2.0 起，点击左下角「检查更新」读取 GitHub 最新稳定版的 `latest.json`。有新版本时可确认安装并重启。安装前会校验签名和版本。旧版需要手动安装一次。
- 首版未进行 Apple 公证或 Windows Authenticode 签名，系统可能提示无法验证开发者。请核对发布页的 SHA256SUMS 文件。更新包签名与系统分发签名用途不同。

![JSON 工作区](docs/preview.png)

## 25 个工具

| 分类 | 工具 |
| --- | --- |
| 格式化 | JSON（含压缩和校验）、SQL、XML |
| 编解码 | Base64、URL、Unicode、JWT 解析 |
| 时间 | 时间戳转换、日期计算、Cron 年月日时分秒与星期选择、未来 20 次执行时间 |
| 生成 | UUID v4、密码生成、二维码 |
| 文本 | 大小写转换 |
| 开发 | 进制转换、颜色转换 |
| 摘要 | MD5、SHA-256、SHA-512、文件校验 |
| 数据 | JSON ↔ YAML、JSON ↔ CSV |
| 图片 | 图片压缩、格式转换、图片转 Base64 |

工具在本机处理数据。只有主动检查更新和下载版本时需要访问 GitHub。工具间切换会保留当前会话输入，重启后只保留收藏与主题。JWT 仅解码，不验证签名。CSV 使用首行表头，导出会转义可能被表格软件当成公式的内容。图片处理适用于静态 PNG、JPEG、WebP，重新编码可能丢失元数据和透明度。WebP 编码取决于系统 WebView。

## 操作说明

- 收藏后，工具会移至侧栏顶部，取消后回到原分类。
- JSON 可一键展开至第 1、2、3 级，统计只算本层。直接子对象数指值为对象的字段数量，数组内对象数只算数组中直接为对象的元素。复制和保存不包含标签。点击输入或输出后用 Cmd+F / Ctrl+F 查找，回车会定位并展开命中行。
- Cron 保留五段和六段输入。选择器生成七段（秒 分 时 日 月 星期 年），最后一段是 ZKit 扩展，支持星号或单个四位年份。日期和星期选择互斥，按本地时区最多列出未来 20 次。
- 密码在本地生成，长度为 4–128 位，提供 12 位等快捷选项。每种已选字符至少出现一次。**最近 5 次密码会在窗口中明文显示**，可逐条复制。共享屏幕前请清空记录。清空记录会同时清除当前密码，系统剪贴板不受影响。
- 二维码输入时实时预览，点击「生成」或按 ⌘ Enter / Ctrl Enter 记录二维码、内容和时间。保留最近 10 次，可点击历史缩略图重新载入。两类历史都在内存中，关闭窗口或刷新后清除。
- 图片转 Base64 支持选择文件、粘贴按钮及 ⌘ V / Ctrl V。粘贴按钮可能需要系统授权。
- 进制转换默认输入十进制，支持二、八、十、十六进制整数。颜色页支持色盘、常用色、HEX、RGB、HSL 和吸色笔。Mac 版使用系统吸色笔，Windows 版依赖 WebView2 的 EyeDropper 支持。

## 开发

安装 Node.js 24、稳定版 Rust 和 [Tauri 2 系统依赖](https://v2.tauri.app/start/prerequisites/)。Windows 使用 MSVC、WebView2 和 C++ 构建工具，macOS 使用 Xcode Command Line Tools。

```sh
npm ci
npm test
npm run tauri dev
```

单独调试前端用 `npm run dev`。安装 Chrome 后在另一个终端运行 `node tests/smoke.mjs` 可逐项检查工具。设置 ZKIT_URL 为本地前端地址后，运行 node tests/interaction.mjs 可测试查找、收藏、Cron 和生成器。

## 打包

- macOS 上运行 `npm run tauri build -- --bundles app`。
- Windows 上运行 `npm run tauri build -- --bundles nsis`。
- 安装包位于 `src-tauri/target/release/bundle/`。本地开发构建不含分发证书。

React、shadcn/ui、Tailwind CSS 和 CodeMirror 构成工作区。工具注册表在 `src/catalog.ts`，文本与文件任务由 Web Worker 调用 `src/engine.ts`，图片在本地 Canvas 处理。Rust 提供桌面窗口、UUID 和原生文件保存。

## 许可证

[MIT](LICENSE) · 第三方组件保留各自的许可证。

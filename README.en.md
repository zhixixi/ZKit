# ZKit

[简体中文](README.md) · English · [Latest release](https://github.com/zhixixi/ZKit/releases/latest) · [MIT](LICENSE)

ZKit is a desktop toolkit for Windows and macOS. Its 25 tools process data locally. The interface is in Simplified Chinese. Press Cmd+K or Ctrl+K to find a tool, then Enter to open it. Star a tool to pin it to the top of the sidebar.

![JSON workspace](docs/preview.png)

## Install and update

- **Apple silicon Macs** — Open the DMG and drag ZKit into Applications. Launch it from there so updates can replace the app.
- **Windows x64** — Run the EXE installer. WebView2 is required.
- **Updates** — Starting with v0.2.0, click 检查更新 in the lower left. ZKit reads the latest stable release manifest from GitHub. If you choose to install an update, ZKit verifies its signature and version before installation. Save your work before restarting. Earlier versions require one manual installation.

The initial builds are not notarized by Apple or signed with Windows Authenticode. Your OS may warn about the publisher. Check the installer against SHA256SUMS on the release page. The updater uses a separate signing key.

## Tools

| Group | Tools |
| --- | --- |
| Formatting | JSON formatting, minification and validation, SQL, XML |
| Encoding | Base64, URL, Unicode, JWT inspection without signature verification |
| Time | Unix timestamps, date arithmetic, Cron scheduling |
| Generators | UUID v4, passwords, QR codes |
| Text | Case conversion |
| Development | Integer base conversion, color picker and conversion |
| Digests | MD5, SHA-256, SHA-512, file verification |
| Data | JSON ↔ YAML, JSON ↔ CSV |
| Images | Compression, format conversion, image to Base64 |

## Using the workspace

- Expand JSON to depth 1, 2 or 3. Counts cover direct children only. Array elements are counted separately. Cmd+F or Ctrl+F searches the focused editor, including folded text. Badges are excluded from copied or exported data.
- Cron accepts five or six fields. The picker adds an optional seventh year field, either a four-digit year or an asterisk. It lists up to 20 upcoming local times.
- **The last five passwords are displayed in plain text.** Clear history before sharing your screen. Clearing also removes the current password but leaves the system clipboard untouched. Each password has 4–128 characters and includes every selected class.
- QR codes preview as you type. Click 生成 or press Cmd+Enter or Ctrl+Enter to record a code, its contents and time. Click a thumbnail to recall one of the last ten codes.
- Tool inputs and both histories are held in memory until the window closes or reloads. Only favorites and the theme persist. Manual update checks and downloads contact GitHub.
- Paste images with Cmd+V or Ctrl+V. Re-encoding static PNG, JPEG or WebP files can remove metadata or transparency. WebP export and screen color picking depend on platform support.
- Integer conversion accepts signed binary, octal, decimal and hexadecimal inputs. CSV uses a header row and escapes potential spreadsheet formulas on export.

## Development

Install Node.js 24, stable Rust and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/). Use Xcode Command Line Tools on macOS or MSVC C++ Build Tools on Windows.

```sh
npm ci
npm test
npm run tauri dev
```

For browser testing, start the frontend with `npm run dev`. With Chrome installed, run `node tests/smoke.mjs`. Set ZKIT_URL to your local development URL before running `node tests/interaction.mjs` and `node tests/local.mjs`.

Build the app with `npm run tauri build -- --bundles app` on macOS or `npm run tauri build -- --bundles nsis` on Windows. Output goes into `src-tauri/target/release/bundle/`. Fork maintainers should replace the update endpoint and public key before distributing builds.

The workspace uses React, shadcn/ui, Tailwind CSS and CodeMirror. See `src/catalog.ts` for tool definitions, `src/engine.ts` for worker tasks and `src-tauri/src/main.rs` for native commands.

## License

[MIT](LICENSE). Third-party components retain their own licenses.

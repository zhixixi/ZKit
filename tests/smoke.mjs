import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const p = await browser.newPage({ viewport: { width: 1200, height: 760 } });
  p.setDefaultTimeout(9000);
  p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 180));
  });
  await p.goto(process.env.ZKIT_URL || "http://localhost:1420");
  await p.waitForSelector(".success");
  await p.screenshot({ path: "dist/preview.png" });
  const nav = p.locator(".navItem");
  assert.equal(await nav.count(), 32);
  for (let i = 0; i < 32; i++) {
    const item = nav.nth(i);
    const name = await item.innerText();
    await item.click();
    if (i === 26 || i >= 29)
      await p
        .locator("input[type=file]")
        .setInputFiles("src-tauri/icons/128x128.png");
    await p.waitForSelector(".success,.error");
    if (await p.locator(".error").count())
      ((process.exitCode = 1),
        console.log("ERROR", name, await p.locator(".error").innerText()));
    else console.log("OK", name);
  }
} finally {
  await browser.close();
}

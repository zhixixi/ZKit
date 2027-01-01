import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 1220, height: 800 } });
  p.setDefaultTimeout(4500);
  p.on("pageerror", (e) => {
    console.log(e.message);
    process.exitCode = 1;
  });
  await p.goto(process.env.ZKIT_URL || "http://localhost:1421");
  const button = (name) => p.getByRole("button", { name, exact: true });
  const ok = () => p.locator(".success").waitFor();
  const output = p.locator(".result");
  await ok();
  await p.screenshot({ path: "docs/preview.png" });
  await p.getByText("5 字段 · 直接子对象数 1").waitFor();
  await p.getByText("2 项 · 数组内对象数 2").waitFor();
  assert.equal(await p.locator(".jsonCount").count(), 6);
  for (const key of ["Meta", "Control"]) {
    for (const right of [false, true]) {
      const pane = right ? output : p.locator("section").first();
      if (right) await button("全部折叠").click();
      await pane.locator(".cm-content").click();
      await p.keyboard.press(key + "+f");
      const field = pane.locator(".cm-search input.cm-textfield").first();
      await field.fill("Base64");
      await field.press("ArrowRight");
      await field.press("Enter");
      await pane.locator(".cm-searchMatch-selected").waitFor();
      console.log(key, "find", right ? "folded output" : "input", "OK");
      await field.press("Escape");
    }
  }
  await button("Cron 表达式").click();
  await ok();
  assert.equal(await output.locator(".cm-line").count(), 20);
  for (const [k, v] of Object.entries({
    年: "2035",
    月: "7",
    日: "15",
    时: "9",
    分: "24",
    秒: "6",
  }))
    await p.getByLabel(k, { exact: true }).selectOption(v);
  await p.getByText("6 24 9 15 7 * 2035", { exact: true }).waitFor();
  await output.getByText(/2035-07-15\s+09:24:06/).waitFor();
  await button("添加收藏").click();
  await p.reload();
  await ok();
  assert.equal(await p.locator(".navItem").first().innerText(), "Cron 表达式");
  assert.equal(await button("Cron 表达式").count(), 1);
  await button("Cron 表达式").click();
  await button("取消收藏").click();
  assert.equal(await p.locator(".navItem").first().innerText(), "JSON 格式化");
  console.log("Cron and favorites OK");
  for (const name of ["密码生成"]) {
    await button(name).click();
    await ok();
    const slider = p.getByRole("slider");
    await button("12").click();
    await ok();
    assert.equal((await p.locator(".generated code").innerText()).length, 12);
    await button("16").click();
    await ok();
    assert.equal((await p.locator(".generated code").innerText()).length, 16);
    await slider.press("ArrowRight");
    await ok();
    assert.equal((await p.locator(".generated code").innerText()).length, 17);
    await button("24").click();
    await ok();
    for (const check of await p
      .locator(".generator input[type=checkbox]")
      .all())
      await check.uncheck();
    await p.getByText("请至少选择一种字符类型").waitFor();
    await p.getByRole("checkbox", { name: /数字/ }).check();
    await ok();
    const val = await p.locator(".generated code").innerText();
    assert.match(val, /^[0-9]{24}$/);
    await button("重新生成").click();
    await ok();
    await p.waitForFunction((old) => {
      const next = document.querySelector(".generated code")?.textContent;
      return next && next !== old;
    }, val);
    assert.notEqual(val, await p.locator(".generated code").innerText());
    await p.getByRole("checkbox", { name: /特殊字符/ }).check();
    await p.getByRole("checkbox", { name: /数字/ }).uncheck();
    await ok();
    assert.match(
      await p.locator(".generated code").innerText(),
      /^[^a-zA-Z0-9]{24}$/,
    );
    console.log(name, "OK");
  }
} finally {
  await browser.close();
}

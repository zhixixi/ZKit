import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 1220, height: 800 },
    colorScheme: "dark",
  });
  p.setDefaultTimeout(4200);
  p.on("pageerror", (e) => {
    console.log(e.message);
    process.exitCode = 1;
  });
  const btn = (name) => p.getByRole("button", { name, exact: true });
  const ok = () => p.waitForSelector(".success");
  const rows = p.locator(".historyRow");
  await p.goto(process.env.ZKIT_URL || "http://localhost:1421");
  await ok();
  const names = await p.locator(".navItem").allTextContents();
  for (const t of [
    "HTML 实体",
    "CSS 格式化",
    "HTML 格式化",
    "YAML 格式化",
    "正则测试",
    "JSONPath",
    "模拟数据",
    "随机字符串",
  ])
    assert(!names.includes(t));
  for (const [level, n] of [
    [1, 3],
    [2, 2],
    [3, 0],
  ]) {
    await btn(level + " 级").click();
    assert.equal(await p.locator(".cm-foldPlaceholder").count(), n);
  }
  console.log("JSON levels passed");
  await btn("SQL 格式化").click();
  await ok();
  for (const dark of [true, false]) {
    if (!dark) await btn("切换主题").click();
    const cm = p.locator(".cm-content").first();
    await cm.click();
    await p.keyboard.press("Meta+a");
    const selection = p.locator(".cm-selectionBackground").first();
    await selection.waitFor();
    const color = await selection.evaluate(
      (el) => getComputedStyle(el).backgroundColor,
    );
    assert.equal(color, dark ? "rgb(54, 91, 148)" : "rgb(184, 214, 255)");
  }
  console.log("selection passed");
  await btn("进制转换").click();
  await ok();
  assert.equal(await p.locator(".convertInput select").inputValue(), "10");
  await p.locator(".convertInput select").selectOption("16");
  await p.locator(".convertInput textarea").fill("FF");
  await ok();
  assert.deepEqual(await p.locator(".valueRow code").allTextContents(), [
    "11111111",
    "377",
    "255",
    "FF",
  ]);
  await btn("颜色转换").click();
  await btn("#ef4444").click();
  await p
    .locator(".valueRow code")
    .getByText("#ef4444", { exact: true })
    .waitFor();
  assert.equal(await p.locator(".valueRow").count(), 3);
  console.log("conversions passed");
  await btn("密码生成").click();
  await btn("12").click();
  const values = [];
  for (let i = 0; i < 6; i++) {
    await btn("重新生成").click();
    const str = await p.locator(".generated code").innerText();
    assert.equal(str.length, 12);
    values.unshift(str);
  }
  assert.equal(await rows.count(), 5);
  for (let i = 0; i < 5; i++) {
    assert.equal(await rows.nth(i).getByLabel("显示密码").count(), 0);
    assert.equal(await rows.nth(i).locator("code").textContent(), values[i]);
    assert.ok(await rows.nth(i).locator("time").getAttribute("datetime"));
  }
  await btn("二维码").click();
  await ok();
  assert.equal(await rows.count(), 0);
  for (let i = 0; i < 11; i++) {
    const cm = p.locator(".cm-content").first();
    await cm.click();
    await p.keyboard.press("Meta+a");
    await p.keyboard.insertText("项目 " + i);
    await btn("生成").click();
    await rows
      .first()
      .getByText("项目 " + i, { exact: true })
      .waitFor();
  }
  assert.equal(await rows.count(), 10);
  assert.equal(await rows.last().locator("code").textContent(), "项目 1");
  assert.equal(await rows.locator("time").count(), 10);
  assert.equal(await rows.locator("img").count(), 10);
  await btn("清空记录").click();
  assert.equal(await rows.count(), 0);
  await btn("密码生成").click();
  assert.equal(await rows.count(), 5);
  await btn("清空记录").click();
  assert.equal(await rows.count(), 0);
  await btn("重新生成").click();
  await ok();
  assert.equal((await p.locator(".generated code").innerText()).length, 12);
  assert.equal(await rows.count(), 1);
  await p.reload();
  await btn("二维码").click();
  await ok();
  assert.equal(await rows.count(), 0);
  console.log("histories passed");
  await btn("图片转 Base64").click();
  await p.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.height = canvas.width = 5;
    const blob = await new Promise((r) => canvas.toBlob(r));
    const dt = new DataTransfer();
    dt.items.add(new File([blob], "pasted.png", { type: "image/png" }));
    window.dispatchEvent(
      new ClipboardEvent("paste", { clipboardData: dt, cancelable: true }),
    );
  });
  await ok();
  assert.match(
    await p.locator("textarea").inputValue(),
    /^data:image\/png;base64,iVBOR/,
  );
  console.log("paste passed");
} finally {
  await browser.close();
}

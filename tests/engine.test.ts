import test from "node:test";
import assert from "node:assert/strict";
import { tools } from "../src/catalog";
import { run } from "../src/engine";
const call = (id: string, input: string, action = 0, param = "") =>
  run({ id, input, action, param, indent: 2 });
test("catalog contains exactly 32 tools", () =>
  assert.equal(new Set(tools.map((t) => t.id)).size, 32));
for (const t of tools.filter(
  (t) => !["image", "img64", "compress", "file"].includes(t.id),
)) {
  test(t.name, async () =>
    assert.ok((await call(t.id, t.sample, 0, t.initial)).length),
  );
}
for (const name of ["unicode", "base64", "url", "entity"]) {
  test(name + " round trip", async () => {
    const s = "你好世界 🪄 & <a>";
    assert.equal(await call(name, await call(name, s), 1), s);
  });
}
test("JSON keeps large integers and spaces in strings", async () => {
  const s = '{"n":9007199254740993,"s":"a b"}';
  assert.equal(await call("json", await call("json", s), 1), s);
  await assert.rejects(() => call("json", "{bad}"));
});
test("file digest", async () => {
  const result = await run({
    id: "file",
    input: "",
    param: "900150983cd24fb0d6963f7d28e17f72",
    file: new File(["abc"], "sample.txt"),
    action: 0,
    indent: 2,
  });
  assert.match(result, /校验通过/);
  assert.match(result, /ba7816bf8f01cfea414140de5dae2223/);
});
test("dates", async () => {
  assert.equal(await call("date", "2024-02-28", 0, "1"), "2024-02-29");
  assert.equal(await call("date", "2024-02-28", 1, "2024-03-01"), "2 天");
});
test("convert", async () => {
  assert.match(await call("radix", "ff", 0, "16"), /255/);
  assert.equal(
    JSON.parse(await call("jc", 'name,value\n"A,B",2', 1))[0].name,
    "A,B",
  );
  assert.equal(JSON.parse(await call("jy", "name: ZKit", 1)).name, "ZKit");
});

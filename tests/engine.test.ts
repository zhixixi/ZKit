import test from "node:test";
import assert from "node:assert/strict";
import { tools } from "../src/catalog";
import { run } from "../src/engine";
const call = (id: string, input: string, action = 0, param = "") =>
  run({ id, input, action, param, indent: 2 });
test("catalog contains exactly 25 tools", () =>
  assert.equal(new Set(tools.map((t) => t.id)).size, 25));
for (const t of tools.filter(
  (t) => !["image", "img64", "compress", "file"].includes(t.id),
)) {
  test(t.name, async () =>
    assert.ok((await call(t.id, t.sample, 0, t.initial)).length),
  );
}
for (const name of ["unicode", "base64", "url"]) {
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
import { chooseField, nextRuns } from "../src/cron";
test("Cron accepts 5 or 6 fields and shows 20 times", () => {
  const now = new Date(2026, 0, 1);
  for (const expr of ["* * * * *", "3 * * * * *"])
    assert.equal(nextRuns(expr, now).length, 20);
  assert.match(nextRuns("3 * * * * *", now)[0], /00:00:03/);
});
test("Cron respects year boundaries and finite schedules", () => {
  const now = new Date(2026, 0, 1);
  assert.deepEqual(nextRuns("0 0 0 1 1 * 2027", now), [
    "2027-01-01  00:00:00  周五",
  ]);
  assert.equal(nextRuns("0 0 0 1 1 * 2025", now).length, 0);
  assert.equal(nextRuns("0 0 0 1 * * 2027", now).length, 12);
  assert.equal(nextRuns("0 0 0 29 2 * 2027", now).length, 0);
  assert.throws(() => nextRuns("0 0 0 1 * * foo", now));
});
test("Cron picker updates seconds, day and year without conflicting with weekday", () => {
  let expr = chooseField("0 9 * * 1-5", 3, "12");
  expr = chooseField(expr, 0, "45");
  expr = chooseField(expr, 6, "2035");
  assert.equal(expr, "45 0 9 12 * * 2035");
  assert.equal(chooseField(expr, 5, "0"), "45 0 9 * * 0 2035");
});
import { summaries } from "../src/json";
test("JSON badges count each container and only direct child objects", () => {
  assert.deepEqual(
    summaries('{"a":{"b":1},"c":[{},42,{"d":true}]}').map((x) => x.label),
    [
      "2 字段 · 直接子对象数 1",
      "1 字段 · 直接子对象数 0",
      "3 项 · 数组内对象数 2",
      "0 字段 · 直接子对象数 0",
      "1 字段 · 直接子对象数 0",
    ],
  );
});
import { generate, alphabets } from "../src/random";
test("all 15 nonempty combinations include every chosen class and exclude the rest", () => {
  for (let mask = 1; mask < 16; mask++) {
    const flags = alphabets
      .filter((_, i) => mask & (1 << i))
      .map((a) => a.key)
      .join("");
    for (const len of [4, 16, 24, 128, 4096]) {
      const value = generate(len, flags);
      assert.equal(value.length, len);
      for (const group of alphabets)
        assert.equal(
          [...value].some((c) => group.chars.includes(c)),
          flags.includes(group.key),
        );
    }
  }
  assert.throws(() => generate(8, ""));
  assert.throws(() => generate(2, "nlus"));
});
for (const id of ["password"]) {
  test(
    id + " validates limits and all character selections at 16 and 24",
    async () => {
      for (let mask = 1; mask <= 15; mask++) {
        const flags = alphabets
          .filter((_, i) => mask & (1 << i))
          .map((a) => a.key)
          .join("");
        for (const n of [16, 24]) {
          const value = await call(id, String(n), 0, flags);
          assert.equal(value.length, n);
          for (const g of alphabets)
            assert.equal(
              [...value].some((c) => g.chars.includes(c)),
              flags.includes(g.key),
            );
        }
      }
      await assert.rejects(call(id, "16", 0, ""));
      await assert.rejects(call(id, "129", 0, "n"));
    },
  );
}

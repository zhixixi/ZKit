export const alphabets = [
  { key: "n", label: "数字", chars: "0123456789", sample: "0–9" },
  {
    key: "l",
    label: "小写字母",
    chars: "abcdefghijklmnopqrstuvwxyz",
    sample: "a–z",
  },
  {
    key: "u",
    label: "大写字母",
    chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    sample: "A–Z",
  },
  {
    key: "s",
    label: "特殊字符",
    chars: "!@#$%^&*()-_=+[]{}:;,.?/~",
    sample: "! @ # $ …",
  },
];
export function generate(length: number, flags: string) {
  const selected = alphabets.filter((g) => flags.includes(g.key));
  if (!selected.length) throw Error("请至少选择一种字符类型");
  if (!Number.isInteger(length) || length < selected.length || length > 4096)
    throw Error("长度不能小于已选类型数，也不能超过 4096");
  const pool = selected.map((g) => g.chars).join("");
  // Reject the incomplete final bucket, then reject strings missing any required group.
  const limit = 256 - (256 % pool.length);
  const bytes = new Uint8Array(Math.max(64, length));
  for (let attempt = 0; attempt < 1000; attempt++) {
    let result = "";
    while (result.length < length) {
      crypto.getRandomValues(bytes);
      for (const b of bytes) {
        if (b < limit) result += pool[b % pool.length];
        if (result.length === length) break;
      }
    }
    if (
      selected.every((group) =>
        Array.from(group.chars).some((c) => result.includes(c)),
      )
    )
      return result;
  }
  throw Error("随机生成失败，请重试");
}

export function generateForTool(id: string, input: string, param: string) {
  const length = Number(input);
  if (
    id === "password" &&
    (!Number.isInteger(length) || length < 4 || length > 128)
  )
    throw Error("密码长度应为 4–128 位");
  return generate(length, param);
}

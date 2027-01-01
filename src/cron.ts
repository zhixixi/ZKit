import { CronExpressionParser } from "cron-parser";

// ZKit extends standard five-field Cron with optional leading seconds and trailing year.
export function cronFields(input: string) {
  const parts = input.trim().split(/\s+/);
  if (parts.length === 5) parts.unshift("0");
  if (parts.length === 6) parts.push("*");
  return parts.length === 7 ? parts : null;
}

export function chooseField(input: string, index: number, value: string) {
  const fields = cronFields(input) ?? ["0", "0", "0", "*", "*", "*", "*"];
  fields[index] = value;
  // Avoid accidentally matching either an old weekday filter or the newly selected day.
  if (value !== "*" && (index === 3 || index === 5))
    fields[index === 3 ? 5 : 3] = "*";
  return fields.join(" ");
}

const pad = (value: number) => String(value).padStart(2, "0");
function localTime(date: Date) {
  const day = [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join("-");
  const time = [date.getHours(), date.getMinutes(), date.getSeconds()]
    .map(pad)
    .join(":");
  return day + "  " + time + "  周" + "日一二三四五六"[date.getDay()];
}

export function nextRuns(input: string, now = new Date()) {
  const fields = cronFields(input);
  if (!fields)
    throw Error("请使用五段、六段或七段表达式（秒 分 时 日 月 星期 年）");
  const last = fields[6];
  if (last !== "*" && !/^[1-9]\d{3}$/.test(last))
    throw Error("年份请选择四位年份或 *");
  const year = last === "*" ? null : Number(last);
  // Start just before local midnight to include the first second of a future year.
  const start =
    year && year > now.getFullYear()
      ? new Date(new Date(year, 0, 1).getTime() - 1000)
      : now;
  const expression = CronExpressionParser.parse(fields.slice(0, 6).join(" "), {
    currentDate: start,
  });
  const times: string[] = [];
  if (!year || year >= now.getFullYear()) {
    for (let i = 0; i < 20; i++) {
      const next = expression.next().toDate();
      if (year && next.getFullYear() !== year) break;
      times.push(localTime(next));
    }
  }
  return times;
}

import { cronFields, chooseField } from "./cron";
const sequence = (n: number, first = 0) =>
  Array.from({ length: n }, (_, i) => String(i + first));
const options = [
  { index: 6, label: "年", values: sequence(51, new Date().getFullYear()) },
  { index: 4, label: "月", values: sequence(12, 1) },
  { index: 3, label: "日", values: sequence(31, 1) },
  { index: 2, label: "时", values: sequence(24) },
  { index: 1, label: "分", values: sequence(60) },
  { index: 0, label: "秒", values: sequence(60) },
  { index: 5, label: "星期", values: ["1-5", "6,0", ...sequence(7)] },
];
const weekdays: Record<string, string> = { "1-5": "工作日", "6,0": "周末" };
export function CronPicker({
  value,
  change,
}: {
  value: string;
  change: (s: string) => void;
}) {
  const fields = cronFields(value);
  return (
    <div className="cronPicker">
      {options.map(({ label, index, values }) => {
        const current = fields?.[index] ?? "";
        return (
          <label key={index}>
            {label}
            <select
              aria-label={label}
              value={current}
              onChange={(e) =>
                change(chooseField(value, index, e.target.value))
              }
            >
              <option value="*">{index === 5 ? "不限" : "每" + label}</option>
              {current !== "*" && !values.includes(current) && (
                <option value={current}>{current || "选择"}</option>
              )}
              {values.map((v) => (
                <option key={v} value={v}>
                  {index === 5
                    ? weekdays[v] || "周" + "日一二三四五六"[Number(v)]
                    : v.padStart(2, "0")}
                </option>
              ))}
            </select>
          </label>
        );
      })}
    </div>
  );
}

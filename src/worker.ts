import { run, type Task } from "./engine";
self.onmessage = async ({ data }: { data: Task }) => {
  try {
    self.postMessage({ value: await run(data) });
  } catch (e) {
    self.postMessage({ error: e instanceof Error ? e.message : String(e) });
  }
};

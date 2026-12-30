import assert from "node:assert/strict";
import test from "node:test";
import { themeSchedule } from "../src/site-theme.js";

test("the automatic theme switches at 06:00 and 18:00 device time", () => {
  const at = (day, hours, minutes = 0) => new Date(2026, 11, day, hours, minutes);
  assert.deepEqual(themeSchedule(at(1, 5, 59)), { theme: "dark", next: at(1, 6).getTime() });
  assert.deepEqual(themeSchedule(at(1, 6)), { theme: "light", next: at(1, 18).getTime() });
  assert.deepEqual(themeSchedule(at(1, 17, 59)), { theme: "light", next: at(1, 18).getTime() });
  assert.deepEqual(themeSchedule(at(1, 18)), { theme: "dark", next: at(2, 6).getTime() });
});

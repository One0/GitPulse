import { expect, test } from "vitest";
import { generate, defaults, keys } from "../lib/card";
test("matches the README filename", () => {
  const c = generate(defaults);
  expect(c.markdown(false)).toBe(
    "![GitPulse · One0](./GitPulse-One0-aurora-en.svg)",
  );
});
test("renders rounded repository averages", () => {
  expect(generate(defaults).svg).toContain("78/100");
  expect(generate({ ...defaults, profile: "nova-dev" }).svg).toContain(
    "83/100",
  );
});
test("isolates demo profiles", () =>
  expect(generate({ ...defaults, profile: "nova-dev" }).svg).not.toContain(
    "One0",
  ));
test("localizes console labels", () =>
  expect(
    generate({ ...defaults, theme: "console", language: "pl" }).svg,
  ).toContain("Gwiazdki"));
test("hides optional metrics", () =>
  expect(generate({ ...defaults, visible: [] }).svg).not.toMatch(
    /Stars|Repo health|XP|Streak|Repositories|Python/,
  ));
test.each(keys)("reflects hidden %s in demo URL", (key) => {
  const c = generate({ ...defaults, visible: keys.filter((k) => k !== key) });
  expect(new URL(c.url).searchParams.get("show_" + key)).toBe("false");
});

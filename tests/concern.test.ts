import { describe, expect, it } from "vitest";
import { parseBirthInput } from "@/lib/input";
import { concernForPrompt } from "@/lib/reading";

const base = { gender: "male", calendar: "solar", year: 1990, month: 5, day: 15, hour: 10 };

describe("가장 궁금한 것", () => {
  it("선택한 값은 입력으로 받아들이고, 없는 값·엉뚱한 값은 거른다", () => {
    expect(parseBirthInput({ ...base, concern: "money" })).toMatchObject({ ok: true, value: { concern: "money" } });
    expect(parseBirthInput(base)).toMatchObject({ ok: true });
    expect(parseBirthInput({ ...base, concern: "health" }).ok).toBe(false);
  });
  it("고르면 감정서 요청에 주제를 넣고, 안 고르면 키를 넣지 않는다", () => {
    expect(concernForPrompt("love")).toEqual({ 가장궁금한것: "연애·결혼" });
    expect(concernForPrompt(undefined)).toEqual({});
  });
});

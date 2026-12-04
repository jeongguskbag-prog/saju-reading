import { describe, expect, it } from "vitest";
import { splitLead } from "@/components/ReportView";

describe("핵심 한 줄 나누기", () => {
  it("첫 문장과 나머지로 나눈다", () => {
    const r = splitLead("귀하의 일간은 갑목으로 곧게 뻗는 큰 나무와 같습니다. 그래서 방향을 쉽게 바꾸지 않습니다.");
    expect(r?.first).toBe("귀하의 일간은 갑목으로 곧게 뻗는 큰 나무와 같습니다.");
    expect(r?.rest).toBe("그래서 방향을 쉽게 바꾸지 않습니다.");
  });
  it("문장이 하나뿐이거나 너무 짧으면 나누지 않는다", () => {
    expect(splitLead("한 문장뿐인 단락입니다 이것은 충분히 깁니다.")).toBeNull();
    expect(splitLead("짧다. 그래서 나누지 않는다.")).toBeNull();
  });
});

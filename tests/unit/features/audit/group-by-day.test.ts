import { describe, expect, it } from "vitest";
import { auditDayLabel, groupAuditByDay } from "@/features/audit/utils/group-by-day";
import { formatTime } from "@/lib/utils";

// 18/12/2026 10:00 in Vietnam (UTC+7).
const now = new Date("2026-12-18T03:00:00Z");

const entry = (id: string, createdAt: string) => ({
  id,
  action: "role.update",
  entity: "Role",
  entityId: "r1",
  createdAt,
  ip: null,
  actor: null,
});

describe("auditDayLabel", () => {
  it("names today and yesterday, else shows the date", () => {
    expect(auditDayLabel("18/12/2026", now)).toBe("Hôm nay");
    expect(auditDayLabel("17/12/2026", now)).toBe("Hôm qua");
    expect(auditDayLabel("16/12/2026", now)).toBe("16/12/2026");
  });
});

describe("groupAuditByDay", () => {
  it("groups consecutive entries by Vietnam calendar day, keeping their order", () => {
    const days = groupAuditByDay(
      [
        entry("a", "2026-12-18T02:00:00Z"),
        entry("b", "2026-12-17T18:30:00Z"), // 01:30 on 18/12 in Vietnam
        entry("c", "2026-12-17T10:00:00Z"),
      ],
      now,
    );
    expect(days.map((day) => [day.label, day.entries.map((e) => e.id)])).toEqual([
      ["Hôm nay", ["a", "b"]],
      ["Hôm qua", ["c"]],
    ]);
  });

  it("returns nothing for no entries", () => {
    expect(groupAuditByDay([], now)).toEqual([]);
  });
});

describe("formatTime", () => {
  it("shows the Vietnam time of day", () => {
    expect(formatTime("2026-12-17T18:30:00Z")).toBe("01:30");
    expect(formatTime(null)).toBe("");
  });
});

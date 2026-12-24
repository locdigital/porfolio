import { describe, expect, it } from "vitest";
import { getNotePreview, getNoteTitle } from "../../../data/notes";
import { getNotesUrl, parseNotesUrl } from "../../../lib/app-routes";
import { formatFullDate, formatListDate, getDateGroup } from "./note-dates";

const now = Date.parse("2026-12-08T18:00:00+07:00");

describe("Notes data", () => {
  it("takes the preview from the line after the title", () => {
    const note = { id: "x", folder: "Notes", createdAt: "", updatedAt: "", body: "# Title\n\n- **Bold** item" };
    expect(getNoteTitle(note)).toBe("Title");
    expect(getNotePreview(note)).toBe("Bold item");
  });
});

describe("Notes routes", () => {
  it("round-trips a note id", () => {
    expect(parseNotesUrl(getNotesUrl("weekly-review")).noteId).toBe("weekly-review");
    expect(parseNotesUrl("/notes").noteId).toBeNull();
    expect(getNotesUrl(null)).toBe("/notes");
  });
});

describe("Notes dates", () => {
  it("groups like Apple Notes", () => {
    expect(getDateGroup(Date.parse("2026-12-08T09:00:00+07:00"), now)).toBe("Today");
    expect(getDateGroup(Date.parse("2026-12-07T23:00:00+07:00"), now)).toBe("Yesterday");
    expect(getDateGroup(Date.parse("2026-12-03T07:00:00+07:00"), now)).toBe("Previous 7 Days");
    expect(getDateGroup(Date.parse("2026-11-16T21:52:00+07:00"), now)).toBe("Previous 30 Days");
    expect(getDateGroup(Date.parse("2026-10-23T22:00:00+07:00"), now)).toBe("October");
    expect(getDateGroup(Date.parse("2025-12-31T23:05:00+07:00"), now)).toBe("2025");
  });

  it("formats list and detail dates", () => {
    expect(formatListDate(Date.parse("2026-12-08T17:52:00+07:00"), now)).toBe("17:52");
    expect(formatListDate(Date.parse("2026-12-06T10:00:00+07:00"), now)).toBe("Sunday");
    expect(formatListDate(Date.parse("2026-11-22T10:00:00+07:00"), now)).toBe("22/11/26");
    expect(formatFullDate(Date.parse("2026-12-08T17:52:00+07:00"))).toBe("8 December 2026 at 17:52");
  });

  it("formats day-only dates without a time", () => {
    const time = Date.parse("2026-12-08T00:00:00Z");
    expect(formatListDate(time, now, true)).toBe("Today");
    expect(formatFullDate(time, true)).toBe("8 December 2026");
  });
});

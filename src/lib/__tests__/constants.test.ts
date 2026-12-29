import { describe, expect, it } from "vitest";
import { getYearsOfExperience } from "../constants";

describe("getYearsOfExperience", () => {
  it("conta anos completos desde julho de 2017", () => {
    expect(getYearsOfExperience(new Date(2026, 5, 30))).toBe(8);
    expect(getYearsOfExperience(new Date(2026, 6, 1))).toBe(9);
  });
});

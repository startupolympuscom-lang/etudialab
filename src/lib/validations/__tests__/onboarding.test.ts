import { describe, it, expect } from "vitest";
import {
  locationStepSchema,
  levelStepSchema,
  subjectsStepSchema,
  goalsStepSchema,
  availabilityStepSchema,
  preferencesStepSchema,
} from "@/lib/validations/onboarding";

const VALID_UUID = "00000000-0000-0000-0000-000000000031";

describe("locationStepSchema", () => {
  it("requires a country and a valid academic system id", () => {
    expect(locationStepSchema.safeParse({ country: "Maroc", academic_system_id: VALID_UUID }).success).toBe(true);
    expect(locationStepSchema.safeParse({ country: "", academic_system_id: VALID_UUID }).success).toBe(false);
    expect(locationStepSchema.safeParse({ country: "Maroc", academic_system_id: "not-a-uuid" }).success).toBe(false);
  });
});

describe("levelStepSchema", () => {
  it("requires a grade but allows an optional branch", () => {
    expect(levelStepSchema.safeParse({ grade_id: VALID_UUID, branch_id: "" }).success).toBe(true);
    expect(levelStepSchema.safeParse({ grade_id: VALID_UUID }).success).toBe(true);
    expect(levelStepSchema.safeParse({ grade_id: "" }).success).toBe(false);
  });
});

describe("subjectsStepSchema", () => {
  it("requires at least one subject with a confidence between 1 and 5", () => {
    expect(subjectsStepSchema.safeParse({ subject_confidence: { [VALID_UUID]: 3 } }).success).toBe(true);
    expect(subjectsStepSchema.safeParse({ subject_confidence: {} }).success).toBe(false);
    expect(subjectsStepSchema.safeParse({ subject_confidence: { [VALID_UUID]: 6 } }).success).toBe(false);
    expect(subjectsStepSchema.safeParse({ subject_confidence: { [VALID_UUID]: 0 } }).success).toBe(false);
  });
});

describe("goalsStepSchema", () => {
  it("requires at least one goal", () => {
    expect(goalsStepSchema.safeParse({ goals: ["pass_exam"], difficult_topics: "", target_exam_date: "" }).success).toBe(true);
    expect(goalsStepSchema.safeParse({ goals: [], difficult_topics: "", target_exam_date: "" }).success).toBe(false);
  });
});

describe("availabilityStepSchema", () => {
  it("requires hours in range and at least one preferred day", () => {
    expect(
      availabilityStepSchema.safeParse({ weekly_availability_hours: 5, preferred_days: ["mon"], preferred_time_of_day: "evening" })
        .success
    ).toBe(true);
    expect(
      availabilityStepSchema.safeParse({ weekly_availability_hours: 5, preferred_days: [], preferred_time_of_day: "evening" }).success
    ).toBe(false);
    expect(
      availabilityStepSchema.safeParse({ weekly_availability_hours: -1, preferred_days: ["mon"], preferred_time_of_day: "evening" })
        .success
    ).toBe(false);
  });
});

describe("preferencesStepSchema", () => {
  it("accepts a supported language and boolean consent", () => {
    expect(preferencesStepSchema.safeParse({ preferred_language: "fr", diagnostic_consent: true }).success).toBe(true);
    expect(preferencesStepSchema.safeParse({ preferred_language: "de", diagnostic_consent: true }).success).toBe(false);
  });
});

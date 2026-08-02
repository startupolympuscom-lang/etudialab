import { describe, it, expect } from "vitest";
import {
  isChoiceAnswerCorrect,
  isNumericAnswerCorrect,
  computeScorePercent,
  isMasteryAchieved,
  computeObjectiveMasteryLevel,
  resolveMasteryStatus,
} from "@/lib/grading";

describe("isChoiceAnswerCorrect", () => {
  it("marks a single_choice answer correct only when the exact choice matches", () => {
    expect(isChoiceAnswerCorrect("single_choice", ["a"], ["a"])).toBe(true);
    expect(isChoiceAnswerCorrect("single_choice", ["b"], ["a"])).toBe(false);
    expect(isChoiceAnswerCorrect("single_choice", [], ["a"])).toBe(false);
  });

  it("treats true_false like single_choice", () => {
    expect(isChoiceAnswerCorrect("true_false", ["vrai"], ["vrai"])).toBe(true);
    expect(isChoiceAnswerCorrect("true_false", ["faux"], ["vrai"])).toBe(false);
  });

  it("requires an exact set match for multiple_choice", () => {
    expect(isChoiceAnswerCorrect("multiple_choice", ["a", "b"], ["a", "b"])).toBe(true);
    expect(isChoiceAnswerCorrect("multiple_choice", ["b", "a"], ["a", "b"])).toBe(true); // order independent
    expect(isChoiceAnswerCorrect("multiple_choice", ["a"], ["a", "b"])).toBe(false); // missing a correct option
    expect(isChoiceAnswerCorrect("multiple_choice", ["a", "b", "c"], ["a", "b"])).toBe(false); // extra wrong option
    expect(isChoiceAnswerCorrect("multiple_choice", [], ["a", "b"])).toBe(false);
  });
});

describe("isNumericAnswerCorrect", () => {
  it("accepts an exact match", () => {
    expect(isNumericAnswerCorrect(1, 1, 0)).toBe(true);
  });

  it("accepts values within tolerance", () => {
    expect(isNumericAnswerCorrect(0.995, 1, 0.01)).toBe(true);
    expect(isNumericAnswerCorrect(1.005, 1, 0.01)).toBe(true);
  });

  it("rejects values outside tolerance", () => {
    expect(isNumericAnswerCorrect(1.5, 1, 0.01)).toBe(false);
  });

  it("rejects when the response or answer is missing", () => {
    expect(isNumericAnswerCorrect(null, 1, 0.01)).toBe(false);
    expect(isNumericAnswerCorrect(1, null, 0.01)).toBe(false);
  });
});

describe("computeScorePercent", () => {
  it("computes a 0-100 percentage from earned/total points", () => {
    expect(computeScorePercent(4, 5)).toBe(80);
    expect(computeScorePercent(0, 5)).toBe(0);
    expect(computeScorePercent(5, 5)).toBe(100);
  });

  it("returns 0 when there is nothing gradable, instead of dividing by zero", () => {
    expect(computeScorePercent(0, 0)).toBe(0);
  });
});

describe("isMasteryAchieved", () => {
  it("compares the score against the threshold expressed as a fraction", () => {
    expect(isMasteryAchieved(80, 0.8)).toBe(true);
    expect(isMasteryAchieved(79.9, 0.8)).toBe(false);
    expect(isMasteryAchieved(100, 0.8)).toBe(true);
  });
});

describe("computeObjectiveMasteryLevel", () => {
  it("computes a 0-1 fraction", () => {
    expect(computeObjectiveMasteryLevel(3, 4)).toBe(0.75);
    expect(computeObjectiveMasteryLevel(0, 0)).toBe(0);
  });
});

describe("resolveMasteryStatus", () => {
  it("classifies mastery level against the module's threshold", () => {
    expect(resolveMasteryStatus(0.9, 0.8)).toBe("mastered");
    expect(resolveMasteryStatus(0.5, 0.8)).toBe("in_progress");
    expect(resolveMasteryStatus(0, 0.8)).toBe("not_started");
  });

  it("treats the threshold boundary as mastered (>=)", () => {
    expect(resolveMasteryStatus(0.8, 0.8)).toBe("mastered");
  });
});

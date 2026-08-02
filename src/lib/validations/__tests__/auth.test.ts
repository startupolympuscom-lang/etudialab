import { describe, it, expect } from "vitest";
import { signupSchema, loginSchema, resetPasswordSchema } from "@/lib/validations/auth";

describe("signupSchema", () => {
  const base = {
    firstName: "Yasmine",
    lastName: "El Amrani",
    accountType: "student" as const,
    email: "yasmine@example.com",
    password: "supersecret1",
    confirmPassword: "supersecret1",
  };

  it("accepts a valid signup payload", () => {
    expect(signupSchema.safeParse(base).success).toBe(true);
  });

  it("rejects a password shorter than 8 characters", () => {
    const result = signupSchema.safeParse({ ...base, password: "short1", confirmPassword: "short1" });
    expect(result.success).toBe(false);
  });

  it("rejects mismatched password confirmation", () => {
    const result = signupSchema.safeParse({ ...base, confirmPassword: "somethingElse1" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("confirmPassword"))).toBe(true);
    }
  });

  it("rejects an invalid email", () => {
    const result = signupSchema.safeParse({ ...base, email: "not-an-email" });
    expect(result.success).toBe(false);
  });

  it("rejects an empty first name", () => {
    const result = signupSchema.safeParse({ ...base, firstName: "  " });
    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("accepts a valid login payload", () => {
    expect(loginSchema.safeParse({ email: "a@b.com", password: "x" }).success).toBe(true);
  });

  it("rejects an empty password", () => {
    expect(loginSchema.safeParse({ email: "a@b.com", password: "" }).success).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  it("requires matching passwords", () => {
    expect(resetPasswordSchema.safeParse({ password: "abcdefgh", confirmPassword: "abcdefgh" }).success).toBe(true);
    expect(resetPasswordSchema.safeParse({ password: "abcdefgh", confirmPassword: "different" }).success).toBe(false);
  });
});

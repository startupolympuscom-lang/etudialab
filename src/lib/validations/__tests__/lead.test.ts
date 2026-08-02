import { describe, it, expect } from "vitest";
import { leadCaptureSchema } from "@/lib/validations/lead";

describe("leadCaptureSchema", () => {
  it("accepts a valid lead with an email", () => {
    const result = leadCaptureSchema.safeParse({
      fullName: "Sara Bennani",
      email: "sara@example.com",
      whatsapp: "",
      contactType: "student",
      consent: true,
    });
    expect(result.success).toBe(true);
  });

  it("accepts a valid lead with only a WhatsApp number", () => {
    const result = leadCaptureSchema.safeParse({
      fullName: "Sara Bennani",
      email: "",
      whatsapp: "+212600000000",
      contactType: "parent",
      consent: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects a lead with neither email nor WhatsApp", () => {
    const result = leadCaptureSchema.safeParse({
      fullName: "Sara Bennani",
      email: "",
      whatsapp: "",
      contactType: "student",
      consent: true,
    });
    expect(result.success).toBe(false);
  });

  it("rejects a lead without consent", () => {
    const result = leadCaptureSchema.safeParse({
      fullName: "Sara Bennani",
      email: "sara@example.com",
      whatsapp: "",
      contactType: "student",
      consent: false,
    });
    expect(result.success).toBe(false);
  });

  it("rejects an empty full name", () => {
    const result = leadCaptureSchema.safeParse({
      fullName: "",
      email: "sara@example.com",
      whatsapp: "",
      contactType: "student",
      consent: true,
    });
    expect(result.success).toBe(false);
  });
});

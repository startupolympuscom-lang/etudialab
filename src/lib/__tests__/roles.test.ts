import { describe, it, expect } from "vitest";
import { hasAnyRole, STAFF_ROLES, ADMIN_ROLES } from "@/lib/roles";

describe("hasAnyRole", () => {
  it("returns false for a user with no roles", () => {
    expect(hasAnyRole(null, ADMIN_ROLES)).toBe(false);
    expect(hasAnyRole(undefined, ADMIN_ROLES)).toBe(false);
    expect(hasAnyRole([], ADMIN_ROLES)).toBe(false);
  });

  it("returns true when the user has at least one allowed role", () => {
    expect(hasAnyRole(["student"], ["student", "parent"])).toBe(true);
    expect(hasAnyRole(["content_editor"], STAFF_ROLES)).toBe(true);
    expect(hasAnyRole(["admin"], ADMIN_ROLES)).toBe(true);
    expect(hasAnyRole(["super_admin"], ADMIN_ROLES)).toBe(true);
  });

  it("returns false when none of the user's roles are allowed", () => {
    expect(hasAnyRole(["student"], ADMIN_ROLES)).toBe(false);
    expect(hasAnyRole(["parent"], STAFF_ROLES)).toBe(false);
  });

  it("never trusts a role that isn't explicitly present", () => {
    // A student role must never implicitly grant admin/staff access.
    expect(hasAnyRole(["student"], ["admin", "super_admin", "content_editor"])).toBe(false);
  });
});

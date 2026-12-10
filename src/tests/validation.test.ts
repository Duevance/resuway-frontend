import { describe, expect, it } from "vitest";
import { passwordChecks, validateEmail, validatePassword, validateUrl } from "../schemas/validation";
describe("validation", () => {
  it("validates email", () => { expect(validateEmail("")).not.toBe(""); expect(validateEmail("a@b")).not.toBe(""); expect(validateEmail("a@b.co")).toBe(""); });
  it("validates password rules", () => { expect(validatePassword("short1")).not.toBe(""); expect(validatePassword("longenough")).not.toBe(""); expect(validatePassword("longenough1")).toBe(""); expect(passwordChecks("abc").filter((c) => c.ok)).toHaveLength(1); });
  it("validates URLs", () => { expect(validateUrl("")).toBe(""); expect(validateUrl("nope")).not.toBe(""); expect(validateUrl("ftp://x.com")).not.toBe(""); expect(validateUrl("https://x.com/job")).toBe(""); });
});

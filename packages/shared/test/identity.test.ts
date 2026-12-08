import { describe, expect, it } from "vitest";
import { maskEmail } from "../src/identity";

describe("maskEmail", () => {
  it("keeps the first four letters and the top-level domain", () => {
    expect(maskEmail("yurijoel@gmail.com")).toBe("yuri*****@***.com");
    expect(maskEmail("ana.costa@suez.co.ao")).toBe("ana.*****@***.ao");
  });

  it("hides all but the first letter of short addresses", () => {
    expect(maskEmail("ze@mail.ao")).toBe("z*****@***.ao");
    expect(maskEmail("a@mail.ao")).toBe("a*****@***.ao");
  });
});

import { describe, expect, it } from "vitest";
import { fieldsOfMajor, fieldsOfMajors } from "./fields.js";

describe("fieldsOfMajor", () => {
  it("places roster spellings, typos included, in their field", () => {
    expect(fieldsOfMajor("Computer science")).toEqual(["computing"]);
    expect(fieldsOfMajor("Computer Engineering")).toEqual(["engineering"]);
    expect(fieldsOfMajor("Bioengineering")).toEqual(["engineering"]);
    expect(fieldsOfMajor("Econonics")).toEqual(["business"]);
    expect(fieldsOfMajor("Psycology")).toEqual(["social_sciences"]);
    expect(fieldsOfMajor("Operations Management & Business Analytics ")).toEqual(["business"]);
    expect(fieldsOfMajor("Letters and Sciences")).toEqual(["undecided"]);
    expect(fieldsOfMajor("Hearing and Speech Science")).toEqual(["health"]);
    expect(fieldsOfMajor("Architecture")).toEqual(["architecture"]);
  });

  it("places a double major in both fields", () => {
    expect(fieldsOfMajor("Computer Science and Film")).toEqual(["computing", "media_humanities"]);
    expect(fieldsOfMajor("Information Science & Political Science")).toEqual(["information", "social_sciences"]);
  });

  it("reads a field label as that field", () => {
    expect(fieldsOfMajor("Life & Physical Sciences")).toEqual(["life_sciences"]);
    expect(fieldsOfMajor("Social Sciences, Law & Policy")).toEqual(["social_sciences"]);
  });

  it("places nothing for blank or unknown text", () => {
    expect(fieldsOfMajor("  ")).toEqual([]);
    expect(fieldsOfMajor("Underwater Basket Weaving")).toEqual([]);
  });
});

describe("fieldsOfMajors", () => {
  it("dedupes and keeps a stable order", () => {
    expect(fieldsOfMajors(["Finance", "Computer Science", "Accounting"])).toEqual(["computing", "business"]);
    expect(fieldsOfMajors(null)).toEqual([]);
  });
});

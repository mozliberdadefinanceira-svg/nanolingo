import { describe, it, expect } from "vitest";
import { syllabify, threeSpeeds } from "@/lib/speech";
describe("three speeds", () => {
  it("splits phrases into words and words into syllables", () => {
    expect(syllabify("Nice to meet you")).toBe("Nice... to... meet... you");
    expect(syllabify("hello")).toBe("hel... lo");
  });
  it("orders syllables, stretched, natural", () => {
    expect(threeSpeeds("Hi").map((p) => p.pace)).toEqual(["syllables", "stretched", undefined]);
  });
});

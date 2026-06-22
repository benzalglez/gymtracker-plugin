import { describe, expect, it } from "vitest";
import { loadConfig, modeAllows } from "../src/config.js";

const base = { GYMTRACKER_URL: "https://gym.test", GYMTRACKER_TOKEN: "tok" };

describe("loadConfig", () => {
  it("defaults to 'default' mode", () => {
    expect(loadConfig({ ...base }).mode).toBe("default");
  });
  it("enables allow-delete when the flag is truthy", () => {
    expect(loadConfig({ ...base, GYMTRACKER_ALLOW_DELETE: "1" }).mode).toBe("allow-delete");
  });
  it("readonly takes precedence over allow-delete", () => {
    expect(loadConfig({ ...base, GYMTRACKER_READONLY: "true", GYMTRACKER_ALLOW_DELETE: "1" }).mode)
      .toBe("readonly");
  });
  it("throws when URL is missing", () => {
    expect(() => loadConfig({ GYMTRACKER_TOKEN: "t" })).toThrow(/GYMTRACKER_URL/);
  });
  it("throws when token is missing", () => {
    expect(() => loadConfig({ GYMTRACKER_URL: "https://x" })).toThrow(/GYMTRACKER_TOKEN/);
  });
});

describe("modeAllows", () => {
  it("readonly allows only reads", () => {
    expect(modeAllows("read", "readonly")).toBe(true);
    expect(modeAllows("write", "readonly")).toBe(false);
    expect(modeAllows("delete", "readonly")).toBe(false);
  });
  it("default allows read + write, not delete", () => {
    expect(modeAllows("write", "default")).toBe(true);
    expect(modeAllows("delete", "default")).toBe(false);
  });
  it("allow-delete allows everything", () => {
    expect(modeAllows("delete", "allow-delete")).toBe(true);
  });
});

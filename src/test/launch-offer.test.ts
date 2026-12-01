import { describe, expect, it } from "vitest";
import { activeLaunchOffer, countdownText, planPrice, type LaunchOffer } from "@/lib/launch-offer";
import { emptyPaymentSettings } from "@/lib/payments";

const now = new Date("2026-12-01T11:59:59Z");
const offer: LaunchOffer = {
  basic_price: 105,
  advanced_price: 230,
  created_at: "2026-12-01T02:00:00Z",
  expires_at: "2026-12-01T12:00:00Z",
};
const settings = emptyPaymentSettings();
settings.mz.basic = "197";
settings.mz.advanced = "329";
settings.br.basic = "19,90";
settings.br.advanced = "37,90";

describe("personalized launch offer", () => {
  it("uses the drawn Básico and Avançado prices while active", () => {
    expect(planPrice(settings, "basic", "mz", offer, now)).toBe("105");
    expect(planPrice(settings, "advanced", "mz", offer, now)).toBe("230");
  });
  it("returns to the normal 197 MT and 329 MT prices at expiry", () => {
    const expired = new Date("2026-12-01T12:00:00Z");
    expect(activeLaunchOffer(offer, expired)).toBe(false);
    expect(planPrice(settings, "basic", "mz", offer, expired)).toBe("197");
    expect(planPrice(settings, "advanced", "mz", offer, expired)).toBe("329");
  });
  it("keeps Brazilian prices unchanged", () => {
    expect(planPrice(settings, "basic", "br", offer, now)).toBe("19,90");
    expect(planPrice(settings, "advanced", "br", offer, now)).toBe("37,90");
  });
  it("shows a ten-hour countdown and never negative time", () => {
    expect(countdownText(offer.expires_at, new Date(offer.created_at))).toBe("10:00:00");
    expect(countdownText(offer.expires_at, new Date("2026-12-01T13:00:00Z"))).toBe("00:00:00");
  });
});

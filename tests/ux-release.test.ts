import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { hasInquiryReceipt } from "@/features/inquiry/receipt";

it("accepts acknowledged first and replay receipts only", () => {
  const receipt = { status: "received", inquiryId: "JC-test-0001" };
  for (const status of [201, 200]) {
    expect(hasInquiryReceipt(status, receipt)).toBe(true);
    for (const bad of [null, {}, "ok", { ...receipt, status: "unknown" }, { ...receipt, inquiryId: " " }]) {
      expect(hasInquiryReceipt(status, bad)).toBe(false);
    }
  }
  for (const status of [202, 409, 429, 503]) expect(hasInquiryReceipt(status, receipt)).toBe(false);
});

const styles = readFileSync("src/styles/tokens.css", "utf8");
function luminance(token: string) {
  const hex = styles.match(new RegExp("--jc-" + token + ": #([a-f0-9]{6})"))?.[1];
  if (!hex) throw Error("Unresolved token " + token);
  return [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const c = parseInt(hex.slice(i * 2, i * 2 + 2), 16) / 255;
    return sum + weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  }, 0);
}
it("keeps primary reading, validation and navigation color pairs above 4.5:1", () => {
  for (const [fg, bg] of [["ink","ivory"],["muted","paper"],["muted","ivory"],["danger","danger-bg"],["success","success-bg"],["gold","teal"],["ivory-muted","teal-deep"],["ivory-soft","teal"]]) {
    const a = luminance(fg), b = luminance(bg);
    expect((Math.max(a,b)+0.05)/(Math.min(a,b)+0.05), fg + "/" + bg).toBeGreaterThanOrEqual(4.5);
  }
});

import { expect } from "chai";
import {
    formatNumber,
    formatPercent,
    sanitizeNumber,
} from "@/core/FormatUtils";

describe("FormatUtils", () => {
    describe("sanitizeNumber", () => {
        it("should return finite numbers unchanged", () => {
            expect(sanitizeNumber(42)).to.equal(42);
            expect(sanitizeNumber("3.14")).to.equal(3.14);
        });

        it("should fall back to 0 for non-finite values", () => {
            expect(sanitizeNumber(NaN)).to.equal(0);
            expect(sanitizeNumber(Infinity)).to.equal(0);
            expect(sanitizeNumber("abc")).to.equal(0);
        });
    });

    describe("formatNumber", () => {
        it("should return em-dash for null or non-finite values", () => {
            expect(formatNumber(null)).to.equal("—");
            expect(formatNumber(NaN)).to.equal("—");
            expect(formatNumber(Infinity)).to.equal("—");
        });

        it("should format zero and normal numbers cleanly", () => {
            expect(formatNumber(0)).to.equal("0");
            expect(formatNumber(1.234567, 4)).to.equal("1.2346");
        });

        it("should use exponential notation for very small or very large values", () => {
            expect(formatNumber(1e-5)).to.equal("1.000e-5");
            expect(formatNumber(1e6)).to.equal("1.000e+6");
        });
    });

    describe("formatPercent", () => {
        it("should format null as em-dash and zero as 0%", () => {
            expect(formatPercent(null)).to.equal("—");
            expect(formatPercent(0)).to.equal("0%");
        });
    });
});

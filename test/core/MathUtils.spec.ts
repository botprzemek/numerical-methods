import "mocha";
import { expect } from "chai";
import { compileExpression } from "@/core/MathUtils";

describe("compileExpression", () => {
    it("evaluates basic arithmetic with ^ as power", () => {
        expect(compileExpression("x^3 - x - 2")(2)).to.equal(4);
    });

    it("supports implicit multiplication", () => {
        expect(compileExpression("2x")(3)).to.equal(6);
        expect(compileExpression("(x+1)(x-1)")(3)).to.equal(8);
        expect(compileExpression("2 sin(x)")(0)).to.equal(0);
    });

    it("does not turn x - -y into a decrement", () => {
        expect(compileExpression("x - -y", ["x", "y"])(1, 2)).to.equal(3);
    });

    it("maps functions and constants", () => {
        expect(compileExpression("exp(x)")(1)).to.be.closeTo(Math.E, 1e-12);
        expect(compileExpression("ln(e)")(0)).to.equal(1);
        expect(compileExpression("log(100)")(0)).to.equal(2);
        expect(compileExpression("2pi")(0)).to.be.closeTo(2 * Math.PI, 1e-12);
    });

    it("does not break identifiers containing x (e.g. exp)", () => {
        expect(compileExpression("exp(0) + x")(1)).to.equal(2);
    });

    it("supports multiple and custom variable names", () => {
        const f = compileExpression("x * y^2 + a", ["x", "y", "a"]);
        expect(f(2, 3, 1)).to.equal(19);
    });

    it("rejects unknown identifiers and arbitrary JavaScript", () => {
        expect(() => compileExpression("Math.sin(x)")).to.throw();
        expect(() => compileExpression("alert(1)")).to.throw();
        expect(() => compileExpression("x + z")).to.throw();
        expect(() => compileExpression("x; 1")).to.throw();
    });

    it("rejects malformed and empty expressions", () => {
        expect(() => compileExpression("x * ")).to.throw();
        expect(() => compileExpression("((x + 1)")).to.throw();
        expect(() => compileExpression("   ")).to.throw();
    });

    it("throws on NaN only when throwOnNaN is set", () => {
        expect(compileExpression("sqrt(x)")(-1)).to.be.NaN;
        expect(() =>
            compileExpression("sqrt(x)", ["x"], { throwOnNaN: true })(-1),
        ).to.throw();
    });
});

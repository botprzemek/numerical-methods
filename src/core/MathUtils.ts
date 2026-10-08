// src/utils/mathEvaluator.ts

export function parseMathFunction(expression: string): (x: number) => number {
    let sanitized = expression
        .replace(/\s+/g, "")
        // Obsługa mnożenia: 2x -> 2*x, 2( -> 2*(, )x -> )*x
        .replace(/(\d)(x|\()/g, "$1*$2")
        .replace(/(\))(x|\d)/g, "$1*$2")
        // Potęgowanie
        .replace(/\^/g, "**")
        // Stałe matematyczne (tylko jako osobne słowa)
        .replace(/\bpi\b/gi, "Math.PI")
        .replace(/\be\b/gi, "Math.E")
        // Funkcje matematyczne (tylko jako osobne słowa)
        .replace(/\bsin\b/g, "Math.sin")
        .replace(/\bcos\b/g, "Math.cos")
        .replace(/\btan\b/g, "Math.tan")
        .replace(/\bexp\b/g, "Math.exp")
        .replace(/\bln\b/g, "Math.log")
        .replace(/\blog\b/g, "Math.log10")
        .replace(/\bsqrt\b/g, "Math.sqrt")
        .replace(/\babs\b/g, "Math.abs");

    try {
        const fn = new Function(
            "x",
            `"use strict"; return (${sanitized});`,
        ) as (x: number) => number;
        return (xVal: number) => {
            const res = fn(xVal);
            if (typeof res !== "number" || isNaN(res)) {
                throw new Error("Nieprawidłowy wynik ewaluacji (NaN)");
            }
            return res;
        };
    } catch (err) {
        throw new Error(`Błąd składni funkcji: ${expression}`);
    }
}

export function parseODEFunction(
    expression: string,
): (x: number, y: number) => number {
    let sanitized = expression
        .replace(/\s+/g, "")
        .replace(/(\d)([xy]|\()/g, "$1*$2")
        .replace(/(\))([xy]|\d)/g, "$1*$2")
        .replace(/\^/g, "**")
        .replace(/\bpi\b/gi, "Math.PI")
        .replace(/\be\b/gi, "Math.E")
        .replace(/\bsin\b/g, "Math.sin")
        .replace(/\bcos\b/g, "Math.cos")
        .replace(/\btan\b/g, "Math.tan")
        .replace(/\bexp\b/g, "Math.exp")
        .replace(/\bln\b/g, "Math.log")
        .replace(/\bsqrt\b/g, "Math.sqrt");

    try {
        const fn = new Function(
            "x",
            "y",
            `"use strict"; return (${sanitized});`,
        ) as (x: number, y: number) => number;
        return (xVal: number, yVal: number) => {
            const res = fn(xVal, yVal);
            if (typeof res !== "number" || isNaN(res)) {
                throw new Error("Nieprawidłowy wynik ewaluacji (NaN)");
            }
            return res;
        };
    } catch (err) {
        throw new Error(`Błąd składni funkcji ODE: ${expression}`);
    }
}

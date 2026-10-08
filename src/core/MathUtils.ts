// src/utils/mathEvaluator.ts

export function parseMathFunction(expression: string): (x: number) => number {
    let sanitized = expression
        .replace(/\s+/g, "")
        .replace(/(\d)(x)/g, "$1*$2")
        .replace(/\)/g, ")")
        .replace(/\^/g, "**")
        .replace(/sin/g, "Math.sin")
        .replace(/cos/g, "Math.cos")
        .replace(/tan/g, "Math.tan")
        .replace(/exp/g, "Math.exp")
        .replace(/ln/g, "Math.log")
        .replace(/log/g, "Math.log10")
        .replace(/sqrt/g, "Math.sqrt")
        .replace(/abs/g, "Math.abs")
        .replace(/pi/gi, "Math.PI")
        .replace(/e/gi, "Math.E");

    return new Function("x", `return ${sanitized};`) as (x: number) => number;
}

export function parseODEFunction(
    expression: string,
): (x: number, y: number) => number {
    let sanitized = expression
        .replace(/\s+/g, "")
        .replace(/(\d)([xy])/g, "$1*$2")
        .replace(/\^/g, "**")
        .replace(/sin/g, "Math.sin")
        .replace(/cos/g, "Math.cos")
        .replace(/exp/g, "Math.exp")
        .replace(/ln/g, "Math.log")
        .replace(/sqrt/g, "Math.sqrt");

    return new Function("x", "y", `return ${sanitized};`) as (
        x: number,
        y: number,
    ) => number;
}

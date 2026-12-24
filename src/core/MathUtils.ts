import type { CompiledExpression, Token } from "@/types";

const FUNCTIONS: Record<string, string> = {
    sin: "Math.sin",
    cos: "Math.cos",
    tan: "Math.tan",
    asin: "Math.asin",
    acos: "Math.acos",
    atan: "Math.atan",
    exp: "Math.exp",
    ln: "Math.log",
    log: "Math.log10",
    sqrt: "Math.sqrt",
    abs: "Math.abs",
};

const CONSTANTS: Record<string, string> = {
    pi: "Math.PI",
    e: "Math.E",
};

const TOKEN_PATTERN =
    /\s*(?:(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+)|([a-z_]\w*)|(\*\*|[-+*/^(),]))/giy;

function tokenize(expression: string, variables: readonly string[]): Token[] {
    const tokens: Token[] = [];
    TOKEN_PATTERN.lastIndex = 0;

    while (TOKEN_PATTERN.lastIndex < expression.length) {
        const start = TOKEN_PATTERN.lastIndex;
        const match = TOKEN_PATTERN.exec(expression);

        if (!match) {
            if (expression.slice(start).trim() === "") break;
            throw new Error(`Nieoczekiwany znak: "${expression[start]}"`);
        }

        const [, number, identifier, operator] = match;

        if (number !== undefined) {
            tokens.push({ kind: "number", text: number });
        } else if (identifier !== undefined) {
            const name = identifier.toLowerCase();
            if (variables.includes(identifier)) {
                tokens.push({ kind: "variable", text: identifier });
            } else if (name in FUNCTIONS) {
                tokens.push({ kind: "function", text: FUNCTIONS[name]! });
            } else if (name in CONSTANTS) {
                tokens.push({ kind: "constant", text: CONSTANTS[name]! });
            } else {
                throw new Error(`Nieznany identyfikator: "${identifier}"`);
            }
        } else if (operator !== undefined) {
            tokens.push({
                kind: "operator",
                text: operator === "^" ? "**" : operator,
            });
        }
    }

    return tokens;
}

const endsOperand = (token: Token) =>
    token.kind === "number" ||
    token.kind === "variable" ||
    token.kind === "constant" ||
    token.text === ")";

const startsOperand = (token: Token) =>
    token.kind !== "operator" || token.text === "(";

export function compileExpression(
    expression: string,
    variables: readonly string[] = ["x"],
    { throwOnNaN = false }: { throwOnNaN?: boolean } = {},
): CompiledExpression {
    if (!expression || expression.trim() === "") {
        throw new Error("Wyrażenie jest puste");
    }

    const tokens = tokenize(expression, variables);
    const parts: string[] = [];

    tokens.forEach((token, i) => {
        const previous = tokens[i - 1];
        if (previous && endsOperand(previous) && startsOperand(token)) {
            parts.push("*");
        }

        parts.push(token.text);
    });

    const source = parts.join(" ");

    let fn: CompiledExpression;
    try {
        fn = new Function(
            ...variables,
            `"use strict"; return (${source});`,
        ) as CompiledExpression;
    } catch {
        throw new Error(`Błąd składni wyrażenia: ${expression}`);
    }

    if (!throwOnNaN) {
        return fn;
    }

    return (...values: number[]) => {
        const result = fn(...values);
        if (Number.isNaN(result)) {
            throw new Error("Nieprawidłowy wynik ewaluacji (NaN)");
        }

        return result;
    };
}

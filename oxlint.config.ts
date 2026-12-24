import { defineConfig } from "oxlint";

export default defineConfig({
    plugins: ["typescript", "vue"],
    categories: {
        correctness: "warn",
    },
    rules: {
        "eslint/no-unused-vars": "error",
        "typescript/no-implied-eval": "off",
    },
    overrides: [
        {
            files: ["test/**/*.ts"],
            rules: {
                "eslint/no-unused-expressions": "off",
            },
        },
    ],
});

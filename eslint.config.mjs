import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

/** @type {import("eslint").Linter.Config[]} */
const config = [
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "coverage/**",
      "playwright-report/**",
      "next-env.d.ts",
    ],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript", "prettier"),
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": [
        "warn",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true },
      ],
      "no-console": ["warn", { allow: ["warn", "error"] }],
      eqeqeq: ["error", "smart"],
      "prefer-const": "error",
      "react/self-closing-comp": "warn",
      "react/jsx-no-useless-fragment": "warn",
      // Hydration safety: locale-dependent output differs between Node and the browser.
      "no-restricted-syntax": [
        "error",
        {
          selector: "CallExpression[callee.property.name='toLocaleString']",
          message: "Use formatNumber / formatCurrency from @/lib/utils (hydration-safe).",
        },
      ],
    },
  },
  {
    // Server-only layers must never pull in React.
    files: ["src/features/*/services/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        { paths: [{ name: "react", message: "Services are framework-agnostic: no React here." }] },
      ],
    },
  },
  {
    // Export templates render HTML strings outside React, so locale output is fine there.
    files: ["src/features/*/utils/export-utils.ts"],
    rules: { "no-restricted-syntax": "off" },
  },
];

export default config;

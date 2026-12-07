import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import tanstackQuery from "@tanstack/eslint-plugin-query";
import boundaries from "eslint-plugin-boundaries";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import eslintConfigPrettier from "eslint-config-prettier";
import { defineConfig, globalIgnores } from "eslint/config";

const sharedBoundariesSettings = {
  "boundaries/elements": [
    { type: "app", pattern: "src/app/**" },
    { type: "shared", pattern: "src/shared/**" },
    { type: "feature", pattern: "src/features/*/**", capture: ["nombre"] },
  ],
  "boundaries/include": ["src/**"],
  // Sin esto boundaries no sabe a qué apunta "@/..." y, al no poder
  // clasificar el destino, no reporta nada: la regla parecería estar
  // activa y no estaría mirando.
  "import/resolver": {
    typescript: { alwaysTryTypes: true, project: "./tsconfig.json" },
  },
};

const sharedRules = {
  "react/jsx-uses-vars": "error",
  "boundaries/dependencies": [
    "error",
    {
      default: "disallow",
      policies: [
        {
          from: [{ element: { type: "app" } }],
          allow: [
            { to: { element: { type: "app" } } },
            { to: { element: { type: "shared" } } },
            { to: { element: { type: "feature" } } },
          ],
        },
        {
          from: [{ element: { type: "shared" } }],
          allow: [{ to: { element: { type: "shared" } } }],
        },
        {
          from: [{ element: { type: "feature" } }],
          allow: [
            { to: { element: { type: "app" } } },
            { to: { element: { type: "shared" } } },
            { to: { element: { type: "feature" } } },
          ],
        },
      ],
    },
  ],
  "jsx-a11y/alt-text": [
    "error",
    { elements: ["img"], img: ["OptimizedImage"] },
  ],
  "jsx-a11y/anchor-is-valid": "error",
  "jsx-a11y/heading-has-content": "error",
  "jsx-a11y/interactive-supports-focus": "error",
  "jsx-a11y/aria-props": "error",
  "jsx-a11y/aria-role": "error",
  "jsx-a11y/role-has-required-aria-props": "error",
  "jsx-a11y/click-events-have-key-events": "warn",
  "jsx-a11y/no-static-element-interactions": "warn",
  "jsx-a11y/no-noninteractive-element-interactions": "warn",
  "jsx-a11y/label-has-associated-control": ["warn", { depth: 4 }],
};

export default defineConfig([
  globalIgnores(["dist"]),
  ...tanstackQuery.configs["flat/recommended"],
  {
    files: ["**/*.{js,jsx}"],
    extends: [
      js.configs.recommended,
      reactHooks.configs["recommended-latest"],
      reactRefresh.configs.vite,
      eslintConfigPrettier,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: "latest",
        ecmaFeatures: { jsx: true },
        sourceType: "module",
      },
    },
    plugins: { react, "jsx-a11y": jsxA11y, boundaries },
    settings: sharedBoundariesSettings,
    rules: {
      ...sharedRules,
      "no-unused-vars": ["error", { varsIgnorePattern: "^[A-Z_]" }],
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      reactHooks.configs["recommended-latest"],
      reactRefresh.configs.vite,
      eslintConfigPrettier,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
        sourceType: "module",
      },
    },
    plugins: { react, "jsx-a11y": jsxA11y, boundaries },
    settings: sharedBoundariesSettings,
    rules: {
      ...sharedRules,
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  // Regla 2.1: prohibido usar axios o axiosConfig fuera de la capa shared/api.
  {
    files: ["src/**/*.{js,jsx,ts,tsx}"],
    ignores: ["src/shared/api/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "axios",
              message:
                "No uses axios fuera de src/shared/api/. Crea una función en el servicio correspondiente y consúmela con TanStack Query (regla 2.1).",
            },
            {
              name: "@/shared/api/axiosConfig",
              message:
                "No importes axiosConfig fuera de src/shared/api/. Expón la operación desde un servicio en src/shared/api/ (regla 2.1).",
            },
          ],
          patterns: [
            {
              group: ["**/axiosConfig", "**/axiosConfig.*"],
              message:
                "axiosConfig es interno de src/shared/api/ (regla 2.1).",
            },
          ],
        },
      ],
    },
  },
  // Los barrels de feature exportan tanto componentes como hooks por diseño.
  {
    files: ["**/index.{js,jsx,ts,tsx}"],
    rules: {
      "react-refresh/only-export-components": "off",
    },
  },
]);

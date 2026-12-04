import js from "@eslint/js";
import globals from "globals";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import eslintConfigPrettier from "eslint-config-prettier";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist"]),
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
    plugins: { react, "jsx-a11y": jsxA11y },
    rules: {
      // Sin esta regla, ESLint no sabe que <Foo /> usa la variable Foo, y
      // marca como no usado cualquier componente que solo aparezca en JSX.
      // El varsIgnorePattern de abajo era el apaño: cubre los imports en
      // mayúscula, pero no los props desestructurados.
      "react/jsx-uses-vars": "error",

      // Accesibilidad. El nivel refleja lo que ya esta limpio: lo que no
      // tiene violaciones entra como error para que no vuelva a entrar
      // ninguna; lo que todavia tiene deuda entra como warning y sube
      // cuando se cierre.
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
      // 8 sitios pendientes, todos clics sobre imagenes dentro de visores
      "jsx-a11y/click-events-have-key-events": "warn",
      "jsx-a11y/no-static-element-interactions": "warn",
      "jsx-a11y/no-noninteractive-element-interactions": "warn",
      // `depth` por encima del 2 por defecto: varias etiquetas llevan su
      // texto dentro de un <div><span>, y con la profundidad por defecto la
      // regla no lo ve y las marca como etiquetas sin texto.
      "jsx-a11y/label-has-associated-control": ["warn", { depth: 4 }],
      "no-unused-vars": ["error", { varsIgnorePattern: "^[A-Z_]" }],
    },
  },
]);

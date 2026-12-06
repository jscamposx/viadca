import js from "@eslint/js";
import globals from "globals";
import tanstackQuery from "@tanstack/eslint-plugin-query";
import boundaries from "eslint-plugin-boundaries";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import eslintConfigPrettier from "eslint-config-prettier";
import { defineConfig, globalIgnores } from "eslint/config";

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
    settings: {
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
    },
    rules: {
      // Sin esta regla, ESLint no sabe que <Foo /> usa la variable Foo, y
      // marca como no usado cualquier componente que solo aparezca en JSX.
      "react/jsx-uses-vars": "error",

      // Reglas 1.2 y 1.3, en sintaxis de boundaries v7. Entran en error
      // porque ya se cumplen: shared no importa de features y ninguna
      // feature entra en los internos de otra. Lo que hacen es impedir que
      // vuelvan a romperse.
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
                // Otra feature: permitido. Que sea a través de su index y
                // no de sus internos (regla 1.3) no está automatizado; ver
                // la nota de abajo.
                { to: { element: { type: "feature" } } },
              ],
            },
          ],
        },
      ],
      /* La regla 1.3 ("de fuera, solo el index") NO está automatizada.
         boundaries/entry-point está deprecada en la v7 y rechaza incluso el
         import legítimo a través del index; el selector `path` de
         dependencies tampoco casa con el index resuelto. Hoy se cumple
         —cero imports profundos entre features— pero lo sostiene la
         revisión, no el linter. Pendiente de revisar al actualizar el
         plugin. */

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
      // Sitios pendientes: clics sobre imágenes dentro de visores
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
              message: "axiosConfig es interno de src/shared/api/ (regla 2.1).",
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

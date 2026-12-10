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
  "jsx-a11y/click-events-have-key-events": "error",
  "jsx-a11y/no-static-element-interactions": "error",
  // `handlers` explicito para QUITAR la familia `image` (`onLoad`, `onError`)
  // que esta regla trae por defecto. En un `<img>` no son interacciones: son
  // su ciclo de carga, la forma nativa de saber si la imagen llego. Eran 4 de
  // los 11 avisos de a11y, todos en `OptimizedImage` e `ImageCarousel`, y
  // ninguno un defecto. Quitarlas es lo que permite que la regla suba a
  // error diciendo lo que de verdad quiere decir.
  "jsx-a11y/no-noninteractive-element-interactions": [
    "error",
    {
      handlers: [
        "onClick",
        "onMouseDown",
        "onMouseUp",
        "onKeyPress",
        "onKeyDown",
        "onKeyUp",
      ],
    },
  ],
  "jsx-a11y/label-has-associated-control": ["error", { depth: 4 }],
};

export default defineConfig([
  globalIgnores(["dist"]),
  ...tanstackQuery.configs["flat/recommended"],
  // Lo unico que queda en JavaScript son los dos scripts de Node de la
  // raiz: el generador del sitemap y el prerenderer de OG. Corren fuera
  // del navegador, asi que llevan sus globales, no las del DOM.
  {
    files: ["*.js", "scripts/**/*.js"],
    extends: [js.configs.recommended, eslintConfigPrettier],
    languageOptions: {
      ecmaVersion: "latest",
      globals: globals.node,
      sourceType: "module",
    },
    rules: {
      "no-unused-vars": ["error", { varsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommendedTypeChecked,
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
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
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

      /* `exhaustive-deps` sube a error: eran 12 avisos y ahora son cero.
         `recommended-latest` la trae en aviso.
         De los 12, nueve eran lecturas viejas o dependencias de mas y se
         arreglaron; los otros tres son casos donde **anadir la
         dependencia rompe el comportamiento** —el `<head>` de `useSEO`,
         el temporizador de un aviso y la cuenta animada del panel— y en
         los dos primeros el arreglo fue un ref al valor vigente, no un
         `disable`. Solo quedan dos `disable`, cada uno con su razon
         escrita al lado (`useSEO` y `HotelFinder`). En error, el
         siguiente que aparezca hay que decidirlo, no dejarlo pasar. */
      "react-hooks/exhaustive-deps": "error",

      /* La familia `no-unsafe-*` sube a error: eran 287 hallazgos y
         ahora son cero.
         Suben juntas porque lo que las cerro fue cerrar los cinco sitios
         por donde un `any` entraba a la app, no poner `as` por encima:
         `Record<string, any>` en `patchHelper`, `AxiosResponse<any>` en
         los servicios, `response.json()` en los de terceros,
         `location.state` del router, `JSON.parse` y `useController` sin
         generico. Sin esto, cada uno volveria a abrirse en silencio: el
         `any` de un borde no se queda en el borde.
         `parseResponse` sigue devolviendo el dato crudo casteado cuando
         el esquema falla (excepcion 7), y eso no es un `any`: es
         `z.output<TSchema>`. */
      "@typescript-eslint/no-unsafe-assignment": "error",
      "@typescript-eslint/no-unsafe-member-access": "error",
      "@typescript-eslint/no-unsafe-call": "error",
      "@typescript-eslint/no-unsafe-return": "error",
      "@typescript-eslint/no-unsafe-argument": "error",

      /* `checksVoidReturn.attributes` apagado es la configuracion que
         typescript-eslint documenta para React: un `onClick={async …}` y
         el `onSubmit={handleSubmit(enviar)}` de React Hook Form —que
         devuelve una promesa por diseño— son los 49 hallazgos, y ninguno
         es un fallo. Lo que si queda vigilado es pasar una promesa donde
         se espera un valor, que es lo que rompe de verdad. */
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { attributes: false } },
      ],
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
  // Sistema de diseño: Inter, una sola familia. `font-serif` no está
  // declarado en `@theme`, así que resuelve al de Tailwind
  // (`ui-serif, Georgia, Cambria, "Times New Roman", …`) y mete una
  // segunda tipografía en silencio. Eran seis titulares de la home. Si
  // algún día se quiere un serif de display, se declara el token y se
  // quita esta regla, que es una decisión deliberada y no un descuido.
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "Literal[value=/\\bfont-serif\\b/]",
          message:
            "El sistema de diseño es Inter, una sola familia: `font-serif` resuelve a Georgia/Times. Quita la clase y hereda `--default-font-family`.",
        },
        {
          selector: "TemplateElement[value.raw=/\\bfont-serif\\b/]",
          message:
            "El sistema de diseño es Inter, una sola familia: `font-serif` resuelve a Georgia/Times. Quita la clase y hereda `--default-font-family`.",
        },
      ],
    },
  },
  // Los barrels de feature exportan tanto componentes como hooks por diseño.
  // `main.tsx` es el punto de entrada, no un módulo que se recargue en
  // caliente, y `useScrollAnimations` expone sus dos hooks junto al
  // `AnimatedSection` que los usa: separarlos dejaría un archivo de tres
  // líneas.
  {
    files: [
      "**/index.{js,jsx,ts,tsx}",
      "src/main.tsx",
      "src/shared/hooks/useScrollAnimations.tsx",
    ],
    rules: {
      "react-refresh/only-export-components": "off",
    },
  },
]);

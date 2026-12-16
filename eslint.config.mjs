import { defineConfig, globalIgnores } from "eslint/config";
import eslintJs from "@eslint/js";
import nextPlugin from "@next/eslint-plugin-next";
import tseslint from "typescript-eslint";
import globals from "globals";

const appGlobals = {
  ...globals.browser,
  ...globals.nodeBuiltin,
};

const nodeGlobals = {
  ...globals.node,
};

const tsRecommended = tseslint.configs.recommended.map((config) => ({
  ...config,
  files: ["**/*.{ts,tsx}"],
  languageOptions: {
    ...config.languageOptions,
    globals: {
      ...config.languageOptions?.globals,
      ...appGlobals,
    },
  },
}));

export default defineConfig([
  eslintJs.configs.recommended,
  {
    files: ["**/*.{js,jsx,mjs,cjs}"],
    languageOptions: {
      globals: appGlobals,
    },
  },
  ...tsRecommended,
  {
    files: [
      "app/**/*.{ts,tsx,js,jsx}",
      "components/**/*.{ts,tsx,js,jsx}",
      "features/**/*.{ts,tsx,js,jsx}",
      "lib/**/*.{ts,tsx,js,jsx}",
    ],
    languageOptions: {
      globals: appGlobals,
    },
    plugins: {
      "@next/next": nextPlugin,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
    },
  },
  {
    files: ["scripts/**/*.{mjs,cjs,js}", "tests/**/*.{mjs,cjs,js}"],
    languageOptions: {
      globals: nodeGlobals,
    },
  },
  {
    files: ["**/*.d.ts"],
    rules: {
      "no-undef": "off",
    },
  },
  {
    rules: {
      "no-empty": ["error", { allowEmptyCatch: true }],
    },
  },
  globalIgnores([
    ".next/**",
    ".open-next/**",
    ".wrangler/**",
    "node_modules/**",
    "out/**",
    "build/**",
    "coverage/**",
    "next-env.d.ts",
    "cloudflare-env.d.ts",
  ]),
]);

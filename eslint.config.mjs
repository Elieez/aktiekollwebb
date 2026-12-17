import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // eslint-plugin-react's version auto-detection breaks on ESLint 10,
  // so pin the React major explicitly.
  { settings: { react: { version: "19" } } },
  {
    // New React Compiler rules from eslint-plugin-react-hooks v7. Existing code
    // trips them in a few places; keep them visible as warnings until fixed.
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;

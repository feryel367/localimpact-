import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const forbid = (patterns, message) => ({
  "no-restricted-imports": ["error", { patterns: [{ group: patterns, message }] }],
});

const OUTER_LAYERS = ["@/infrastructure/*", "@/container", "@/container/*", "@/app/*", "@/components/*", "@/lib/*"];
const FRAMEWORKS = ["next", "next/*", "react", "react/*", "drizzle-orm", "drizzle-orm/*", "@clerk/*"];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The dependency rule of the architecture, checked instead of just documented.
    files: ["src/domain/**"],
    rules: forbid(["@/application/*", ...OUTER_LAYERS, ...FRAMEWORKS], "The domain must not depend on outer layers."),
  },
  {
    files: ["src/application/**"],
    rules: forbid([...OUTER_LAYERS, ...FRAMEWORKS], "The application layer only depends on the domain."),
  },
  {
    files: ["src/app/**", "src/components/**", "src/lib/**"],
    rules: forbid(["@/infrastructure/*"], "Use cases go through @/container, never through an adapter."),
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;

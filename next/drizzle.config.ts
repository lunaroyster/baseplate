import "./load-env.js"; // must come before env, which validates on import
import { env } from "@/env";
import { defineConfig } from "drizzle-kit";

if (!env.DATABASE_URL) {
  throw new Error("Set DATABASE_URL in the root .env to use the database.");
}

export default defineConfig({
  out: "./drizzle",
  schema: "./src/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: env.DATABASE_URL,
  },
});

import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "@/db/schema";
import { env } from "@/env";

/** Null when DATABASE_URL is not set. */
export const db = env.DATABASE_URL
  ? drizzle(env.DATABASE_URL, { schema: schema })
  : null;

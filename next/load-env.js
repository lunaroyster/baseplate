import dotenv from "dotenv";

// The monorepo keeps a single .env at its root. Scripts run from `next/`.
dotenv.config({ path: "../.env" });

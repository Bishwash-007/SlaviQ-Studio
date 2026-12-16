import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const url = process.env.NEON_DATABASE_URL;
if (!url) throw new Error("NEON_DATABASE_URL is not set");

/** Drizzle over Neon's HTTP driver (one round trip per query, fine for serverless). */
export const db = drizzle(neon(url), { schema, casing: "snake_case" });
export { schema };

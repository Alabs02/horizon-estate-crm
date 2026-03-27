import { neon } from "@neondatabase/serverless"
import { drizzle } from "drizzle-orm/neon-http"
import * as schema from "./schema"

/**
 * Neon PostgreSQL client for Horizon Estate CRM.
 *
 * Required environment variable:
 *   DATABASE_URL — postgresql://[user]:[password]@[host]/[database]?sslmode=require
 *
 * Obtain from:
 *   Neon Console → your project → Connection Details
 *   OR Supabase Dashboard → Project Settings → Database → Connection string (pooler)
 *
 * The `schema` import enables Drizzle relational queries (db.query.*)
 */

const client = neon(process.env.DATABASE_URL!)

export const db = drizzle(client, { schema })

export type DB = typeof db

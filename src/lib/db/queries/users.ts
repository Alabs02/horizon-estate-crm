import { eq, isNull, and } from "drizzle-orm"
import { db } from "../client"
import { users, type NewUser } from "../schema"

/**
 * Fetch all active (non-deleted) users.
 * Ordered by created_at descending.
 */
export async function getAllUsers() {
  return db
    .select()
    .from(users)
    .where(isNull(users.deleted_at))
    .orderBy(users.created_at)
}

/**
 * Fetch a single user by their CRM UUID.
 * Returns undefined if not found or soft-deleted.
 */
export async function getUserById(id: string) {
  const rows = await db
    .select()
    .from(users)
    .where(and(eq(users.id, id), isNull(users.deleted_at)))
    .limit(1)
  return rows[0] ?? null
}

/**
 * Fetch a single user by their Supabase auth_id.
 * Used after Supabase Auth sign-in to load the CRM profile.
 */
export async function getUserByAuthId(authId: string) {
  const rows = await db
    .select()
    .from(users)
    .where(and(eq(users.auth_id, authId), isNull(users.deleted_at)))
    .limit(1)
  return rows[0] ?? null
}

/**
 * Fetch a single user by email address.
 */
export async function getUserByEmail(email: string) {
  const rows = await db
    .select()
    .from(users)
    .where(and(eq(users.email, email), isNull(users.deleted_at)))
    .limit(1)
  return rows[0] ?? null
}

/**
 * Create a new CRM user profile.
 * Call this after Supabase Auth sign-up to persist role/profile data.
 */
export async function createUser(data: NewUser) {
  const rows = await db
    .insert(users)
    .values({
      ...data,
      created_at: new Date(),
      updated_at: new Date(),
    })
    .returning()
  return rows[0]
}

/**
 * Update an existing user's profile fields.
 * Always bumps updated_at to now.
 */
export async function updateUser(id: string, data: Partial<NewUser>) {
  const rows = await db
    .update(users)
    .set({
      ...data,
      updated_at: new Date(),
    })
    .where(and(eq(users.id, id), isNull(users.deleted_at)))
    .returning()
  return rows[0] ?? null
}

/**
 * Soft-delete a user by setting deleted_at.
 * The record remains in the database for audit purposes.
 */
export async function deleteUser(id: string) {
  const rows = await db
    .update(users)
    .set({ deleted_at: new Date(), updated_at: new Date() })
    .where(and(eq(users.id, id), isNull(users.deleted_at)))
    .returning()
  return rows[0] ?? null
}

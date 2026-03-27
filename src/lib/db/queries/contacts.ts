import { eq, isNull, and, ilike, or } from "drizzle-orm"
import { db } from "../client"
import { contacts, users, type NewContact } from "../schema"

/**
 * Fetch all active (non-deleted) contacts with their assigned agent.
 * Ordered by created_at descending.
 */
export async function getAllContacts() {
  return db
    .select({
      id: contacts.id,
      full_name: contacts.full_name,
      email: contacts.email,
      phone: contacts.phone,
      contact_type: contacts.contact_type,
      company: contacts.company,
      source: contacts.source,
      notes: contacts.notes,
      assigned_agent_id: contacts.assigned_agent_id,
      custom_fields: contacts.custom_fields,
      created_at: contacts.created_at,
      updated_at: contacts.updated_at,
      deleted_at: contacts.deleted_at,
      assigned_agent_name: users.full_name,
    })
    .from(contacts)
    .leftJoin(users, eq(contacts.assigned_agent_id, users.id))
    .where(isNull(contacts.deleted_at))
    .orderBy(contacts.created_at)
}

/**
 * Fetch a single contact by ID, including assigned agent name.
 * Returns null if not found or soft-deleted.
 */
export async function getContactById(id: string) {
  const rows = await db
    .select({
      id: contacts.id,
      full_name: contacts.full_name,
      email: contacts.email,
      phone: contacts.phone,
      contact_type: contacts.contact_type,
      company: contacts.company,
      source: contacts.source,
      notes: contacts.notes,
      assigned_agent_id: contacts.assigned_agent_id,
      custom_fields: contacts.custom_fields,
      created_at: contacts.created_at,
      updated_at: contacts.updated_at,
      deleted_at: contacts.deleted_at,
      assigned_agent_name: users.full_name,
    })
    .from(contacts)
    .leftJoin(users, eq(contacts.assigned_agent_id, users.id))
    .where(and(eq(contacts.id, id), isNull(contacts.deleted_at)))
    .limit(1)
  return rows[0] ?? null
}

/**
 * Search contacts by name, email, or phone.
 * Used for search-as-you-type and dropdown lookups.
 */
export async function searchContacts(query: string) {
  return db
    .select()
    .from(contacts)
    .where(
      and(
        isNull(contacts.deleted_at),
        or(
          ilike(contacts.full_name, `%${query}%`),
          ilike(contacts.email, `%${query}%`),
          ilike(contacts.phone, `%${query}%`)
        )
      )
    )
    .orderBy(contacts.full_name)
    .limit(20)
}

/**
 * Create a new contact record.
 */
export async function createContact(data: NewContact) {
  const rows = await db
    .insert(contacts)
    .values({
      ...data,
      created_at: new Date(),
      updated_at: new Date(),
    })
    .returning()
  return rows[0]
}

/**
 * Update an existing contact.
 * Always bumps updated_at.
 */
export async function updateContact(id: string, data: Partial<NewContact>) {
  const rows = await db
    .update(contacts)
    .set({
      ...data,
      updated_at: new Date(),
    })
    .where(and(eq(contacts.id, id), isNull(contacts.deleted_at)))
    .returning()
  return rows[0] ?? null
}

/**
 * Soft-delete a contact by setting deleted_at.
 * Note: contacts referenced by open deals (RESTRICT) cannot be deleted
 * until those deals are resolved — enforce this at the API layer.
 */
export async function deleteContact(id: string) {
  const rows = await db
    .update(contacts)
    .set({ deleted_at: new Date(), updated_at: new Date() })
    .where(and(eq(contacts.id, id), isNull(contacts.deleted_at)))
    .returning()
  return rows[0] ?? null
}

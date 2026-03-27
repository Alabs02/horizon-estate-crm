import { eq, isNull, and, ilike, or } from "drizzle-orm"
import { db } from "../client"
import { properties, contacts, users, type NewProperty } from "../schema"

/**
 * Fetch all active (non-deleted) properties with owner and agent names.
 * Ordered by created_at descending.
 */
export async function getAllProperties() {
  return db
    .select({
      id: properties.id,
      title: properties.title,
      property_type: properties.property_type,
      listing_type: properties.listing_type,
      price: properties.price,
      location: properties.location,
      bedrooms: properties.bedrooms,
      bathrooms: properties.bathrooms,
      size_sqm: properties.size_sqm,
      status: properties.status,
      description: properties.description,
      images: properties.images,
      owner_id: properties.owner_id,
      assigned_agent_id: properties.assigned_agent_id,
      custom_fields: properties.custom_fields,
      created_at: properties.created_at,
      updated_at: properties.updated_at,
      deleted_at: properties.deleted_at,
      owner_name: contacts.full_name,
      assigned_agent_name: users.full_name,
    })
    .from(properties)
    .leftJoin(contacts, eq(properties.owner_id, contacts.id))
    .leftJoin(users, eq(properties.assigned_agent_id, users.id))
    .where(isNull(properties.deleted_at))
    .orderBy(properties.created_at)
}

/**
 * Fetch a single property by ID, including owner and agent details.
 * Returns null if not found or soft-deleted.
 */
export async function getPropertyById(id: string) {
  const rows = await db
    .select({
      id: properties.id,
      title: properties.title,
      property_type: properties.property_type,
      listing_type: properties.listing_type,
      price: properties.price,
      location: properties.location,
      bedrooms: properties.bedrooms,
      bathrooms: properties.bathrooms,
      size_sqm: properties.size_sqm,
      status: properties.status,
      description: properties.description,
      images: properties.images,
      owner_id: properties.owner_id,
      assigned_agent_id: properties.assigned_agent_id,
      custom_fields: properties.custom_fields,
      created_at: properties.created_at,
      updated_at: properties.updated_at,
      deleted_at: properties.deleted_at,
      owner_name: contacts.full_name,
      assigned_agent_name: users.full_name,
    })
    .from(properties)
    .leftJoin(contacts, eq(properties.owner_id, contacts.id))
    .leftJoin(users, eq(properties.assigned_agent_id, users.id))
    .where(and(eq(properties.id, id), isNull(properties.deleted_at)))
    .limit(1)
  return rows[0] ?? null
}

/**
 * Fetch all properties owned by a specific contact (seller/landlord).
 */
export async function getPropertiesByOwner(ownerId: string) {
  return db
    .select()
    .from(properties)
    .where(and(eq(properties.owner_id, ownerId), isNull(properties.deleted_at)))
    .orderBy(properties.created_at)
}

/**
 * Fetch all properties assigned to a specific agent.
 */
export async function getPropertiesByAgent(agentId: string) {
  return db
    .select()
    .from(properties)
    .where(
      and(eq(properties.assigned_agent_id, agentId), isNull(properties.deleted_at))
    )
    .orderBy(properties.created_at)
}

/**
 * Search properties by title or location.
 */
export async function searchProperties(query: string) {
  return db
    .select()
    .from(properties)
    .where(
      and(
        isNull(properties.deleted_at),
        or(
          ilike(properties.title, `%${query}%`),
          ilike(properties.location, `%${query}%`)
        )
      )
    )
    .orderBy(properties.title)
    .limit(20)
}

/**
 * Create a new property listing.
 */
export async function createProperty(data: NewProperty) {
  const rows = await db
    .insert(properties)
    .values({
      ...data,
      created_at: new Date(),
      updated_at: new Date(),
    })
    .returning()
  return rows[0]
}

/**
 * Update an existing property listing.
 * Always bumps updated_at.
 */
export async function updateProperty(id: string, data: Partial<NewProperty>) {
  const rows = await db
    .update(properties)
    .set({
      ...data,
      updated_at: new Date(),
    })
    .where(and(eq(properties.id, id), isNull(properties.deleted_at)))
    .returning()
  return rows[0] ?? null
}

/**
 * Soft-delete a property by setting deleted_at.
 * Note: properties referenced by open deals (RESTRICT) cannot be deleted
 * until those deals are resolved — enforce this at the API layer.
 */
export async function deleteProperty(id: string) {
  const rows = await db
    .update(properties)
    .set({ deleted_at: new Date(), updated_at: new Date() })
    .where(and(eq(properties.id, id), isNull(properties.deleted_at)))
    .returning()
  return rows[0] ?? null
}

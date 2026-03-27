import { eq, isNull, and } from "drizzle-orm"
import { db } from "../client"
import { deals, contacts, properties, users, type NewDeal } from "../schema"

/**
 * Fetch all active (non-deleted) deals with related contact, property,
 * and assigned agent names joined in a single query.
 * Ordered by created_at descending.
 */
export async function getAllDeals() {
  return db
    .select({
      id: deals.id,
      deal_name: deals.deal_name,
      contact_id: deals.contact_id,
      property_id: deals.property_id,
      deal_value: deals.deal_value,
      stage: deals.stage,
      expected_close_date: deals.expected_close_date,
      commission_percent: deals.commission_percent,
      commission_value: deals.commission_value,
      assigned_agent_id: deals.assigned_agent_id,
      notes: deals.notes,
      custom_fields: deals.custom_fields,
      created_at: deals.created_at,
      updated_at: deals.updated_at,
      deleted_at: deals.deleted_at,
      // Joined fields
      contact_name: contacts.full_name,
      contact_phone: contacts.phone,
      contact_type: contacts.contact_type,
      property_title: properties.title,
      property_location: properties.location,
      property_type: properties.property_type,
      assigned_agent_name: users.full_name,
    })
    .from(deals)
    .leftJoin(contacts, eq(deals.contact_id, contacts.id))
    .leftJoin(properties, eq(deals.property_id, properties.id))
    .leftJoin(users, eq(deals.assigned_agent_id, users.id))
    .where(isNull(deals.deleted_at))
    .orderBy(deals.created_at)
}

/**
 * Fetch a single deal by ID with all related records joined.
 * Returns null if not found or soft-deleted.
 */
export async function getDealById(id: string) {
  const rows = await db
    .select({
      id: deals.id,
      deal_name: deals.deal_name,
      contact_id: deals.contact_id,
      property_id: deals.property_id,
      deal_value: deals.deal_value,
      stage: deals.stage,
      expected_close_date: deals.expected_close_date,
      commission_percent: deals.commission_percent,
      commission_value: deals.commission_value,
      assigned_agent_id: deals.assigned_agent_id,
      notes: deals.notes,
      custom_fields: deals.custom_fields,
      created_at: deals.created_at,
      updated_at: deals.updated_at,
      deleted_at: deals.deleted_at,
      // Joined fields
      contact_name: contacts.full_name,
      contact_phone: contacts.phone,
      contact_type: contacts.contact_type,
      property_title: properties.title,
      property_location: properties.location,
      property_type: properties.property_type,
      assigned_agent_name: users.full_name,
    })
    .from(deals)
    .leftJoin(contacts, eq(deals.contact_id, contacts.id))
    .leftJoin(properties, eq(deals.property_id, properties.id))
    .leftJoin(users, eq(deals.assigned_agent_id, users.id))
    .where(and(eq(deals.id, id), isNull(deals.deleted_at)))
    .limit(1)
  return rows[0] ?? null
}

/**
 * Fetch all deals linked to a specific contact.
 * Used on the Contact detail page to show deal history.
 */
export async function getDealsByContact(contactId: string) {
  return db
    .select({
      id: deals.id,
      deal_name: deals.deal_name,
      deal_value: deals.deal_value,
      stage: deals.stage,
      expected_close_date: deals.expected_close_date,
      commission_percent: deals.commission_percent,
      commission_value: deals.commission_value,
      created_at: deals.created_at,
      updated_at: deals.updated_at,
      property_title: properties.title,
      property_location: properties.location,
    })
    .from(deals)
    .leftJoin(properties, eq(deals.property_id, properties.id))
    .where(and(eq(deals.contact_id, contactId), isNull(deals.deleted_at)))
    .orderBy(deals.created_at)
}

/**
 * Fetch all deals linked to a specific property.
 * Used on the Property detail page to show deal history.
 */
export async function getDealsByProperty(propertyId: string) {
  return db
    .select({
      id: deals.id,
      deal_name: deals.deal_name,
      deal_value: deals.deal_value,
      stage: deals.stage,
      expected_close_date: deals.expected_close_date,
      commission_percent: deals.commission_percent,
      commission_value: deals.commission_value,
      created_at: deals.created_at,
      updated_at: deals.updated_at,
      contact_name: contacts.full_name,
      contact_phone: contacts.phone,
    })
    .from(deals)
    .leftJoin(contacts, eq(deals.contact_id, contacts.id))
    .where(and(eq(deals.property_id, propertyId), isNull(deals.deleted_at)))
    .orderBy(deals.created_at)
}

/**
 * Fetch all deals assigned to a specific agent.
 */
export async function getDealsByAgent(agentId: string) {
  return db
    .select()
    .from(deals)
    .where(
      and(eq(deals.assigned_agent_id, agentId), isNull(deals.deleted_at))
    )
    .orderBy(deals.created_at)
}

/**
 * Create a new deal in the pipeline.
 * commission_value is auto-computed if both deal_value and commission_percent
 * are provided — pass it pre-computed from the API layer.
 */
export async function createDeal(data: NewDeal) {
  const rows = await db
    .insert(deals)
    .values({
      ...data,
      created_at: new Date(),
      updated_at: new Date(),
    })
    .returning()
  return rows[0]
}

/**
 * Update an existing deal (e.g. advance stage, update value).
 * Always bumps updated_at.
 */
export async function updateDeal(id: string, data: Partial<NewDeal>) {
  const rows = await db
    .update(deals)
    .set({
      ...data,
      updated_at: new Date(),
    })
    .where(and(eq(deals.id, id), isNull(deals.deleted_at)))
    .returning()
  return rows[0] ?? null
}

/**
 * Soft-delete a deal by setting deleted_at.
 * The record is retained for reporting and audit purposes.
 */
export async function deleteDeal(id: string) {
  const rows = await db
    .update(deals)
    .set({ deleted_at: new Date(), updated_at: new Date() })
    .where(and(eq(deals.id, id), isNull(deals.deleted_at)))
    .returning()
  return rows[0] ?? null
}

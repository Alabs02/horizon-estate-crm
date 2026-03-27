"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { createDeal, updateDeal, deleteDeal } from "@/lib/db/queries/deals"

// ── Schemas ────────────────────────────────────────────────────────────────────

const DEAL_STAGES = [
  "Inquiry",
  "Viewing Scheduled",
  "Viewing Done",
  "Negotiation",
  "Offer Made",
  "Closed Won",
  "Closed Lost",
] as const

const createDealSchema = z.object({
  deal_name: z.string().min(3, "Deal name must be at least 3 characters"),
  contact_id: z.string().uuid("Valid contact ID required"),
  property_id: z.string().uuid("Valid property ID required"),
  deal_value: z.string().optional().nullable(),
  stage: z.enum(DEAL_STAGES, {
    errorMap: () => ({ message: "Select a valid deal stage" }),
  }).default("Inquiry"),
  expected_close_date: z.string().optional().nullable(),
  commission_percent: z.string().optional().nullable(),
  assigned_agent_id: z
    .string()
    .uuid("Valid agent ID required")
    .optional()
    .nullable(),
  notes: z.string().optional().nullable(),
})

const updateDealSchema = createDealSchema.partial()

// ── Helpers ────────────────────────────────────────────────────────────────────

function formDataToObject(formData: FormData): Record<string, string | null> {
  const obj: Record<string, string | null> = {}
  formData.forEach((value, key) => {
    obj[key] = value === "" ? null : String(value)
  })
  return obj
}

/**
 * Auto-compute commission_value from deal_value × commission_percent / 100.
 * Returns null if either input is missing or non-numeric.
 */
function computeCommission(
  dealValue: string | null | undefined,
  commissionPercent: string | null | undefined
): string | null {
  if (!dealValue || !commissionPercent) return null
  const val = Number(dealValue)
  const pct = Number(commissionPercent)
  if (Number.isNaN(val) || Number.isNaN(pct)) return null
  return ((val * pct) / 100).toFixed(2)
}

// ── Actions ────────────────────────────────────────────────────────────────────

export async function createDealAction(formData: FormData) {
  try {
    const raw = formDataToObject(formData)
    const parsed = createDealSchema.safeParse(raw)

    if (!parsed.success) {
      return {
        success: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      }
    }

    const { deal_value, commission_percent, expected_close_date, ...rest } = parsed.data

    const commission_value = computeCommission(deal_value, commission_percent)

    // biome-ignore lint: date coercion from string form input
    const closeDate = expected_close_date ? new Date(expected_close_date) : null

    const deal = await createDeal({
      ...rest,
      deal_value: deal_value ?? null,
      commission_percent: commission_percent ?? null,
      commission_value,
      expected_close_date: closeDate,
    })

    revalidatePath("/deals")
    revalidatePath("/dashboard")

    return { success: true, data: { id: deal.id } }
  } catch (err) {
    console.error("createDealAction", err)
    return { success: false, error: "Failed to create deal. Please try again." }
  }
}

export async function updateDealAction(id: string, formData: FormData) {
  try {
    const raw = formDataToObject(formData)
    const parsed = updateDealSchema.safeParse(raw)

    if (!parsed.success) {
      return {
        success: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      }
    }

    const { deal_value, commission_percent, expected_close_date, ...rest } = parsed.data

    // biome-ignore lint: build update payload conditionally
    const updatePayload: Record<string, unknown> = { ...rest }

    if (deal_value !== undefined) updatePayload.deal_value = deal_value
    if (commission_percent !== undefined) updatePayload.commission_percent = commission_percent

    // Recompute commission_value whenever either financial field is touched
    if (deal_value !== undefined || commission_percent !== undefined) {
      updatePayload.commission_value = computeCommission(
        deal_value ?? null,
        commission_percent ?? null
      )
    }

    if (expected_close_date !== undefined) {
      // biome-ignore lint: date coercion from string form input
      updatePayload.expected_close_date = expected_close_date
        ? new Date(expected_close_date)
        : null
    }

    const updated = await updateDeal(id, updatePayload)
    if (!updated) return { success: false, error: "Deal not found" }

    revalidatePath("/deals")
    revalidatePath(`/deals/${id}`)
    revalidatePath("/dashboard")

    return { success: true, data: { id: updated.id } }
  } catch (err) {
    console.error("updateDealAction", err)
    return { success: false, error: "Failed to update deal. Please try again." }
  }
}

export async function deleteDealAction(id: string) {
  try {
    const deleted = await deleteDeal(id)
    if (!deleted) return { success: false, error: "Deal not found" }

    revalidatePath("/deals")
    revalidatePath("/dashboard")

    return { success: true, data: { id: deleted.id } }
  } catch (err) {
    console.error("deleteDealAction", err)
    return { success: false, error: "Failed to delete deal. Please try again." }
  }
}

"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { createProperty, updateProperty, deleteProperty } from "@/lib/db/queries/properties"

// ── Schemas ────────────────────────────────────────────────────────────────────

const createPropertySchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  property_type: z.enum(
    ["Apartment", "House", "Duplex", "Land", "Commercial", "Warehouse"],
    { errorMap: () => ({ message: "Select a valid property type" }) }
  ),
  listing_type: z.enum(["Sale", "Rent", "Lease", "Shortlet"], {
    errorMap: () => ({ message: "Select a valid listing type" }),
  }),
  price: z.string().min(1, "Price is required"),
  location: z.string().min(2, "Location is required"),
  bedrooms: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v ? Number.parseInt(v, 10) : 0))
    .pipe(z.number().int().min(0)),
  bathrooms: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v ? Number.parseInt(v, 10) : 0))
    .pipe(z.number().int().min(0)),
  size_sqm: z.string().optional().nullable(),
  status: z
    .enum(["Available", "Under Offer", "Sold", "Rented", "Off Market"])
    .default("Available"),
  description: z.string().optional().nullable(),
  owner_id: z.string().uuid("Valid owner contact ID required").optional().nullable(),
  assigned_agent_id: z
    .string()
    .uuid("Valid agent ID required")
    .optional()
    .nullable(),
})

const updatePropertySchema = createPropertySchema.partial()

// ── Helpers ────────────────────────────────────────────────────────────────────

function formDataToObject(formData: FormData): Record<string, string | null> {
  const obj: Record<string, string | null> = {}
  formData.forEach((value, key) => {
    obj[key] = value === "" ? null : String(value)
  })
  return obj
}

// ── Actions ────────────────────────────────────────────────────────────────────

export async function createPropertyAction(formData: FormData) {
  try {
    const raw = formDataToObject(formData)
    const parsed = createPropertySchema.safeParse(raw)

    if (!parsed.success) {
      return {
        success: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      }
    }

    const property = await createProperty(parsed.data)
    revalidatePath("/properties")
    revalidatePath("/dashboard")

    return { success: true, data: { id: property.id } }
  } catch (err) {
    console.error("createPropertyAction", err)
    return { success: false, error: "Failed to create property. Please try again." }
  }
}

export async function updatePropertyAction(id: string, formData: FormData) {
  try {
    const raw = formDataToObject(formData)
    const parsed = updatePropertySchema.safeParse(raw)

    if (!parsed.success) {
      return {
        success: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      }
    }

    const updated = await updateProperty(id, parsed.data)
    if (!updated) return { success: false, error: "Property not found" }

    revalidatePath("/properties")
    revalidatePath(`/properties/${id}`)
    revalidatePath("/dashboard")

    return { success: true, data: { id: updated.id } }
  } catch (err) {
    console.error("updatePropertyAction", err)
    return { success: false, error: "Failed to update property. Please try again." }
  }
}

export async function deletePropertyAction(id: string) {
  try {
    const deleted = await deleteProperty(id)
    if (!deleted) return { success: false, error: "Property not found" }

    revalidatePath("/properties")
    revalidatePath("/dashboard")

    return { success: true, data: { id: deleted.id } }
  } catch (err) {
    console.error("deletePropertyAction", err)
    return { success: false, error: "Failed to delete property. Please try again." }
  }
}

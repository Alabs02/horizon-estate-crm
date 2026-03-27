"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { createContact, updateContact, deleteContact } from "@/lib/db/queries/contacts"

// ── Schemas ────────────────────────────────────────────────────────────────────

const createContactSchema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Valid email required").optional().nullable(),
  phone: z.string().min(7, "Phone number is required"),
  contact_type: z.enum(["Buyer", "Seller", "Tenant", "Landlord", "Other"], {
    errorMap: () => ({ message: "Select a valid contact type" }),
  }),
  company: z.string().optional().nullable(),
  source: z
    .enum(["Referral", "Website", "Walk-in", "Social Media", "Agent"])
    .optional()
    .nullable(),
  notes: z.string().optional().nullable(),
  assigned_agent_id: z
    .string()
    .uuid("Valid agent ID required")
    .optional()
    .nullable(),
})

const updateContactSchema = createContactSchema.partial()

// ── Helpers ────────────────────────────────────────────────────────────────────

function formDataToObject(formData: FormData): Record<string, string | null> {
  const obj: Record<string, string | null> = {}
  formData.forEach((value, key) => {
    obj[key] = value === "" ? null : String(value)
  })
  return obj
}

// ── Actions ────────────────────────────────────────────────────────────────────

export async function createContactAction(formData: FormData) {
  try {
    const raw = formDataToObject(formData)
    const parsed = createContactSchema.safeParse(raw)

    if (!parsed.success) {
      return {
        success: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      }
    }

    const contact = await createContact(parsed.data)
    revalidatePath("/contacts")
    revalidatePath("/dashboard")

    return { success: true, data: { id: contact.id } }
  } catch (err) {
    console.error("createContactAction", err)
    return { success: false, error: "Failed to create contact. Please try again." }
  }
}

export async function updateContactAction(id: string, formData: FormData) {
  try {
    const raw = formDataToObject(formData)
    const parsed = updateContactSchema.safeParse(raw)

    if (!parsed.success) {
      return {
        success: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      }
    }

    const updated = await updateContact(id, parsed.data)
    if (!updated) return { success: false, error: "Contact not found" }

    revalidatePath("/contacts")
    revalidatePath(`/contacts/${id}`)
    revalidatePath("/dashboard")

    return { success: true, data: { id: updated.id } }
  } catch (err) {
    console.error("updateContactAction", err)
    return { success: false, error: "Failed to update contact. Please try again." }
  }
}

export async function deleteContactAction(id: string) {
  try {
    const deleted = await deleteContact(id)
    if (!deleted) return { success: false, error: "Contact not found" }

    revalidatePath("/contacts")
    revalidatePath("/dashboard")

    return { success: true, data: { id: deleted.id } }
  } catch (err) {
    console.error("deleteContactAction", err)
    return { success: false, error: "Failed to delete contact. Please try again." }
  }
}

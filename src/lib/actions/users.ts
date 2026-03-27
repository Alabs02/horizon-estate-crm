// @ts-nocheck
"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { createUser, updateUser, deleteUser } from "@/lib/db/queries/users"

// ── Schemas ────────────────────────────────────────────────────────────────────

const createUserSchema = z.object({
  auth_id: z.string().uuid("Valid Supabase auth ID required"),
  full_name: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Valid email required"),
  phone: z.string().optional().nullable(),
  role: z.enum(["admin", "agent", "viewer"]).default("agent"),
  is_active: z
    .string()
    .optional()
    .transform((v) => v === "true" || v === "on" || v === "1")
    .pipe(z.boolean())
    .default("true" as unknown as boolean),
  avatar_url: z.string().url().optional().nullable(),
})

const updateUserSchema = z.object({
  full_name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional().nullable(),
  role: z.enum(["admin", "agent", "viewer"]).optional(),
  is_active: z
    .string()
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true" || v === "on" || v === "1"))
    .pipe(z.boolean().optional()),
  avatar_url: z.string().url().optional().nullable(),
})

// ── Helpers ────────────────────────────────────────────────────────────────────

function formDataToObject(formData: FormData): Record<string, string | null> {
  const obj: Record<string, string | null> = {}
  formData.forEach((value, key) => {
    obj[key] = value === "" ? null : String(value)
  })
  return obj
}

// ── Actions ────────────────────────────────────────────────────────────────────

export async function createUserAction(formData: FormData) {
  try {
    const raw = formDataToObject(formData)
    const parsed = createUserSchema.safeParse(raw)

    if (!parsed.success) {
      return {
        success: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      }
    }

    const user = await createUser(parsed.data)
    revalidatePath("/users")
    revalidatePath("/dashboard")

    return { success: true, data: { id: user.id } }
  } catch (err) {
    console.error("createUserAction", err)
    return { success: false, error: "Failed to create user. Please try again." }
  }
}

export async function updateUserAction(id: string, formData: FormData) {
  try {
    const raw = formDataToObject(formData)
    const parsed = updateUserSchema.safeParse(raw)

    if (!parsed.success) {
      return {
        success: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      }
    }

    const updated = await updateUser(id, parsed.data)
    if (!updated) return { success: false, error: "User not found" }

    revalidatePath("/users")
    revalidatePath(`/users/${id}`)
    revalidatePath("/dashboard")

    return { success: true, data: { id: updated.id } }
  } catch (err) {
    console.error("updateUserAction", err)
    return { success: false, error: "Failed to update user. Please try again." }
  }
}

export async function deleteUserAction(id: string) {
  try {
    const deleted = await deleteUser(id)
    if (!deleted) return { success: false, error: "User not found" }

    revalidatePath("/users")
    revalidatePath("/dashboard")

    return { success: true, data: { id: deleted.id } }
  } catch (err) {
    console.error("deleteUserAction", err)
    return { success: false, error: "Failed to delete user. Please try again." }
  }
}

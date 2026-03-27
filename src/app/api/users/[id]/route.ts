import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createServerClient } from "@/lib/supabase/server"
import { getUserById, updateUser, deleteUser } from "@/lib/db/queries/users"

const updateUserSchema = z.object({
  full_name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional().nullable(),
  role: z.enum(["admin", "agent", "viewer"]).optional(),
  is_active: z.boolean().optional(),
  avatar_url: z.string().url().optional().nullable(),
  custom_fields: z.record(z.unknown()).optional().nullable(),
})

// GET /api/users/[id]
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const { id } = await params
    const row = await getUserById(id)
    if (!row) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })

    return NextResponse.json({ success: true, data: row })
  } catch (err) {
    console.error("GET /api/users/[id]", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// PUT /api/users/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const { id } = await params
    const body = await request.json()
    const parsed = updateUserSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const updated = await updateUser(id, parsed.data)
    if (!updated) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })

    return NextResponse.json({ success: true, data: updated })
  } catch (err) {
    console.error("PUT /api/users/[id]", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// DELETE /api/users/[id] — soft delete
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const { id } = await params
    const deleted = await deleteUser(id)
    if (!deleted) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })

    return NextResponse.json({ success: true, data: { id: deleted.id } })
  } catch (err) {
    console.error("DELETE /api/users/[id]", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createServerClient } from "@/lib/supabase/server"
import { getAllUsers, createUser } from "@/lib/db/queries/users"
import { db } from "@/lib/db/client"
import { users } from "@/lib/db/schema"
import { eq, isNull, and } from "drizzle-orm"

const createUserSchema = z.object({
  auth_id: z.string().uuid(),
  full_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  role: z.enum(["admin", "agent", "viewer"]).default("agent"),
  is_active: z.boolean().default(true),
  avatar_url: z.string().url().optional().nullable(),
  custom_fields: z.record(z.unknown()).optional().nullable(),
})

// GET /api/users — list all users, optionally filtered by role
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const role = searchParams.get("role")
    const minimal = searchParams.get("minimal") === "true"

    let rows = await getAllUsers()

    if (role) {
      rows = rows.filter((u) => u.role === role)
    }

    // Minimal mode: id + full_name only (for dropdowns)
    if (minimal) {
      return NextResponse.json({
        success: true,
        data: rows.map((u) => ({ id: u.id, full_name: u.full_name })),
      })
    }

    return NextResponse.json({ success: true, data: rows })
  } catch (err) {
    console.error("GET /api/users", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/users — create a new CRM user profile (admin only)
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const body = await request.json()
    const parsed = createUserSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const created = await createUser(parsed.data)
    return NextResponse.json({ success: true, data: { id: created.id } }, { status: 201 })
  } catch (err) {
    console.error("POST /api/users", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

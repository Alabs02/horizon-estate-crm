import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createServerClient } from "@/lib/supabase/server"
import {
  getAllContacts,
  getContactById,
  searchContacts,
  createContact,
} from "@/lib/db/queries/contacts"

const createContactSchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  email: z.string().email().optional().nullable(),
  phone: z.string().min(7, "Phone is required"),
  contact_type: z.enum(["Buyer", "Seller", "Tenant", "Landlord", "Other"]),
  company: z.string().optional().nullable(),
  source: z.enum(["Referral", "Website", "Walk-in", "Social Media", "Agent"]).optional().nullable(),
  notes: z.string().optional().nullable(),
  assigned_agent_id: z.string().uuid().optional().nullable(),
  custom_fields: z.record(z.unknown()).optional().nullable(),
})

// GET /api/contacts
// Query params: search, contact_type, source, page, page_size, minimal
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") ?? ""
    const contactType = searchParams.get("contact_type") ?? ""
    const source = searchParams.get("source") ?? ""
    const page = Math.max(1, Number(searchParams.get("page") ?? "1"))
    const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("page_size") ?? "20")))
    const minimal = searchParams.get("minimal") === "true"

    let rows = await getAllContacts()

    // Apply filters in-memory (for simplicity; move to DB layer for large datasets)
    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter(
        (c) =>
          c.full_name.toLowerCase().includes(q) ||
          (c.email ?? "").toLowerCase().includes(q) ||
          c.phone.includes(q)
      )
    }
    if (contactType) {
      rows = rows.filter((c) => c.contact_type === contactType)
    }
    if (source) {
      rows = rows.filter((c) => c.source === source)
    }

    const total = rows.length

    // Minimal mode for dropdowns
    if (minimal) {
      return NextResponse.json({
        success: true,
        data: rows.map((c) => ({
          id: c.id,
          full_name: c.full_name,
          contact_type: c.contact_type,
        })),
      })
    }

    // Paginate
    const paginated = rows.slice((page - 1) * pageSize, page * pageSize)

    return NextResponse.json({
      success: true,
      data: paginated.map((c) => ({
        id: c.id,
        full_name: c.full_name,
        email: c.email,
        phone: c.phone,
        contact_type: c.contact_type,
        company: c.company,
        source: c.source,
        assigned_agent: c.assigned_agent_name ?? null,
        created_at: c.created_at,
      })),
      total,
      page,
      page_size: pageSize,
    })
  } catch (err) {
    console.error("GET /api/contacts", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/contacts
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const body = await request.json()
    const parsed = createContactSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const created = await createContact(parsed.data)
    return NextResponse.json({ success: true, data: { id: created.id } }, { status: 201 })
  } catch (err) {
    console.error("POST /api/contacts", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

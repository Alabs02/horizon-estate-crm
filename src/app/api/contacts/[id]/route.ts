import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createServerClient } from "@/lib/supabase/server"
import {
  getContactById,
  updateContact,
  deleteContact,
} from "@/lib/db/queries/contacts"
import { getDealsByContact } from "@/lib/db/queries/deals"

const updateContactSchema = z.object({
  full_name: z.string().min(2).optional(),
  email: z.string().email().optional().nullable(),
  phone: z.string().min(7).optional(),
  contact_type: z.enum(["Buyer", "Seller", "Tenant", "Landlord", "Other"]).optional(),
  company: z.string().optional().nullable(),
  source: z.enum(["Referral", "Website", "Walk-in", "Social Media", "Agent"]).optional().nullable(),
  notes: z.string().optional().nullable(),
  assigned_agent_id: z.string().uuid().optional().nullable(),
  custom_fields: z.record(z.unknown()).optional().nullable(),
})

// GET /api/contacts/[id]
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const { id } = await params
    const contact = await getContactById(id)
    if (!contact) return NextResponse.json({ success: false, error: "Contact not found" }, { status: 404 })

    // Fetch linked deals for the detail page
    const dealRows = await getDealsByContact(id)

    return NextResponse.json({
      success: true,
      data: {
        id: contact.id,
        full_name: contact.full_name,
        email: contact.email,
        phone: contact.phone,
        contact_type: contact.contact_type,
        company: contact.company,
        source: contact.source,
        notes: contact.notes,
        assigned_agent: contact.assigned_agent_name ?? null,
        assigned_agent_id: contact.assigned_agent_id,
        created_at: contact.created_at,
        updated_at: contact.updated_at,
        deals: dealRows.map((d) => ({
          id: d.id,
          deal_name: d.deal_name,
          property: d.property_title ?? "Unknown property",
          stage: d.stage,
          deal_value: d.deal_value,
          expected_close: d.expected_close_date,
        })),
      },
    })
  } catch (err) {
    console.error("GET /api/contacts/[id]", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// PUT /api/contacts/[id]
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
    const parsed = updateContactSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const updated = await updateContact(id, parsed.data)
    if (!updated) return NextResponse.json({ success: false, error: "Contact not found" }, { status: 404 })

    return NextResponse.json({ success: true, data: updated })
  } catch (err) {
    console.error("PUT /api/contacts/[id]", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// DELETE /api/contacts/[id] — soft delete
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const { id } = await params
    const deleted = await deleteContact(id)
    if (!deleted) return NextResponse.json({ success: false, error: "Contact not found" }, { status: 404 })

    return NextResponse.json({ success: true, data: { id: deleted.id } })
  } catch (err) {
    console.error("DELETE /api/contacts/[id]", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createServerClient } from "@/lib/supabase/server"
import { getDealById, updateDeal, deleteDeal } from "@/lib/db/queries/deals"

const updateDealSchema = z.object({
  deal_name: z.string().min(3).optional(),
  contact_id: z.string().uuid().optional(),
  property_id: z.string().uuid().optional(),
  deal_value: z.string().optional().nullable(),
  stage: z
    .enum(["Inquiry", "Viewing Scheduled", "Viewing Done", "Negotiation", "Offer Made", "Closed Won", "Closed Lost"])
    .optional(),
  expected_close_date: z.string().optional().nullable(),
  commission_percent: z.string().optional().nullable(),
  commission_value: z.string().optional().nullable(),
  assigned_agent_id: z.string().uuid().optional().nullable(),
  notes: z.string().optional().nullable(),
  custom_fields: z.record(z.unknown()).optional().nullable(),
})

// GET /api/deals/[id]
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const { id } = await params
    const deal = await getDealById(id)
    if (!deal) return NextResponse.json({ success: false, error: "Deal not found" }, { status: 404 })

    return NextResponse.json({
      success: true,
      data: {
        id: deal.id,
        deal_name: deal.deal_name,
        contact: {
          id: deal.contact_id,
          name: deal.contact_name ?? "Unknown",
          phone: deal.contact_phone ?? "",
          type: deal.contact_type ?? "",
        },
        property: {
          id: deal.property_id,
          title: deal.property_title ?? "Unknown",
          location: deal.property_location ?? "",
          type: deal.property_type ?? "",
        },
        deal_value: deal.deal_value,
        stage: deal.stage,
        expected_close_date: deal.expected_close_date,
        commission_percent: deal.commission_percent,
        commission_value: deal.commission_value,
        assigned_agent: deal.assigned_agent_name ?? null,
        assigned_agent_id: deal.assigned_agent_id,
        notes: deal.notes,
        created_at: deal.created_at,
        updated_at: deal.updated_at,
      },
    })
  } catch (err) {
    console.error("GET /api/deals/[id]", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// PUT /api/deals/[id]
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
    const parsed = updateDealSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const { deal_value, commission_percent, expected_close_date, ...rest } = parsed.data

    // Recompute commission_value if financials changed
    let commissionValue: string | undefined | null = undefined
    if (deal_value !== undefined && commission_percent !== undefined) {
      if (deal_value && commission_percent) {
        commissionValue = ((Number(deal_value) * Number(commission_percent)) / 100).toFixed(2)
      } else {
        commissionValue = null
      }
    }

    const updatePayload: Record<string, unknown> = { ...rest }
    if (deal_value !== undefined) updatePayload.deal_value = deal_value
    if (commission_percent !== undefined) updatePayload.commission_percent = commission_percent
    if (commissionValue !== undefined) updatePayload.commission_value = commissionValue
    if (expected_close_date !== undefined) {
      // biome-ignore lint: date coercion
      updatePayload.expected_close_date = expected_close_date ? new Date(expected_close_date) : null
    }

    const updated = await updateDeal(id, updatePayload)
    if (!updated) return NextResponse.json({ success: false, error: "Deal not found" }, { status: 404 })

    return NextResponse.json({ success: true, data: updated })
  } catch (err) {
    console.error("PUT /api/deals/[id]", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// DELETE /api/deals/[id] — soft delete
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const { id } = await params
    const deleted = await deleteDeal(id)
    if (!deleted) return NextResponse.json({ success: false, error: "Deal not found" }, { status: 404 })

    return NextResponse.json({ success: true, data: { id: deleted.id } })
  } catch (err) {
    console.error("DELETE /api/deals/[id]", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

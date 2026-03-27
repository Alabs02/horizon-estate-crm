import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createServerClient } from "@/lib/supabase/server"
import { getAllDeals, createDeal } from "@/lib/db/queries/deals"

const createDealSchema = z.object({
  deal_name: z.string().min(3, "Deal name is required"),
  contact_id: z.string().uuid("Valid contact ID required"),
  property_id: z.string().uuid("Valid property ID required"),
  deal_value: z.string().optional().nullable(),
  stage: z
    .enum(["Inquiry", "Viewing Scheduled", "Viewing Done", "Negotiation", "Offer Made", "Closed Won", "Closed Lost"])
    .default("Inquiry"),
  expected_close_date: z.string().optional().nullable(),
  commission_percent: z.string().optional().nullable(),
  commission_value: z.string().optional().nullable(),
  assigned_agent_id: z.string().uuid().optional().nullable(),
  notes: z.string().optional().nullable(),
  custom_fields: z.record(z.unknown()).optional().nullable(),
})

// GET /api/deals
// Query params: search, stage, assigned_agent_id, page, page_size
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") ?? ""
    const stage = searchParams.get("stage") ?? ""
    const agentId = searchParams.get("assigned_agent_id") ?? ""
    const page = Math.max(1, Number(searchParams.get("page") ?? "1"))
    const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("page_size") ?? "20")))

    let rows = await getAllDeals()

    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter(
        (d) =>
          d.deal_name.toLowerCase().includes(q) ||
          (d.contact_name ?? "").toLowerCase().includes(q) ||
          (d.property_title ?? "").toLowerCase().includes(q)
      )
    }
    if (stage) rows = rows.filter((d) => d.stage === stage)
    if (agentId) rows = rows.filter((d) => d.assigned_agent_id === agentId)

    const total = rows.length

    // Compute total pipeline value (exclude Closed Lost)
    const pipelineValue = rows
      .filter((d) => d.stage !== "Closed Lost" && d.deal_value)
      .reduce((sum, d) => sum + Number(d.deal_value ?? 0), 0)

    const paginated = rows.slice((page - 1) * pageSize, page * pageSize)

    return NextResponse.json({
      success: true,
      data: paginated.map((d) => ({
        id: d.id,
        deal_name: d.deal_name,
        contact: d.contact_name ?? null,
        property: d.property_title ?? null,
        deal_value: d.deal_value,
        stage: d.stage,
        expected_close_date: d.expected_close_date,
        commission_percent: d.commission_percent,
        assigned_agent: d.assigned_agent_name ?? null,
        created_at: d.created_at,
      })),
      total,
      page,
      page_size: pageSize,
      pipeline_value: pipelineValue,
    })
  } catch (err) {
    console.error("GET /api/deals", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/deals
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const body = await request.json()
    const parsed = createDealSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const { deal_value, commission_percent, expected_close_date, ...rest } = parsed.data

    // Auto-compute commission_value if both inputs are present
    let commissionValue: string | null = null
    if (deal_value && commission_percent) {
      const computed = (Number(deal_value) * Number(commission_percent)) / 100
      commissionValue = computed.toFixed(2)
    }

    const created = await createDeal({
      ...rest,
      deal_value: deal_value ?? null,
      commission_percent: commission_percent ?? null,
      commission_value: commissionValue,
      // biome-ignore lint: expected_close_date coercion
      expected_close_date: expected_close_date ? new Date(expected_close_date) : null,
    })

    return NextResponse.json({ success: true, data: { id: created.id } }, { status: 201 })
  } catch (err) {
    console.error("POST /api/deals", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

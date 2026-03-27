import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"
import { getAllContacts } from "@/lib/db/queries/contacts"
import { getAllProperties } from "@/lib/db/queries/properties"
import { getAllDeals } from "@/lib/db/queries/deals"
import { getAllUsers } from "@/lib/db/queries/users"

const STAGE_ORDER = [
  "Inquiry",
  "Viewing Scheduled",
  "Viewing Done",
  "Negotiation",
  "Offer Made",
  "Closed Won",
  "Closed Lost",
]

// GET /api/dashboard/summary
export async function GET(_request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    // Fetch all entities in parallel
    const [contacts, properties, deals, users] = await Promise.all([
      getAllContacts(),
      getAllProperties(),
      getAllDeals(),
      getAllUsers(),
    ])

    // ── KPIs ──────────────────────────────────────────────────────────────────
    const totalContacts = contacts.length
    const activeListings = properties.filter(
      (p) => p.status === "Available" || p.status === "Under Offer"
    ).length
    const openDeals = deals.filter(
      (d) => d.stage !== "Closed Won" && d.stage !== "Closed Lost"
    ).length
    const pipelineValue = deals
      .filter((d) => d.stage !== "Closed Lost" && d.deal_value)
      .reduce((sum, d) => sum + Number(d.deal_value ?? 0), 0)

    // ── Deal stage breakdown ──────────────────────────────────────────────────
    const dealStages = STAGE_ORDER.map((stage) => ({
      stage,
      count: deals.filter((d) => d.stage === stage).length,
    }))

    // ── Recent activity (last 10 deal + contact changes by created_at) ────────
    const recentDeals = [...deals]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5)
      .map((d) => ({
        id: d.id,
        type: "deal",
        title: "Deal created",
        description: d.deal_name,
        time: d.created_at,
        status: d.stage === "Closed Won" ? "success" : d.stage === "Closed Lost" ? "warning" : "info",
      }))

    const recentContacts = [...contacts]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5)
      .map((c) => ({
        id: c.id,
        type: "contact",
        title: "Contact added",
        description: `${c.full_name} (${c.contact_type}) via ${c.source ?? "unknown"}`,
        time: c.created_at,
        status: "info",
      }))

    const recentActivity = [...recentDeals, ...recentContacts]
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 10)

    // ── Revenue trend (last 6 months of Closed Won deal values) ───────────────
    const now = new Date()
    const revenueTrend = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
      const month = d.toLocaleString("en-NG", { month: "short" })
      const value = deals
        .filter((deal) => {
          if (deal.stage !== "Closed Won" || !deal.created_at) return false
          const dealDate = new Date(deal.created_at)
          return (
            dealDate.getFullYear() === d.getFullYear() &&
            dealDate.getMonth() === d.getMonth()
          )
        })
        .reduce((sum, deal) => sum + Number(deal.deal_value ?? 0), 0)
      return { month, value }
    })

    // ── Top agents by deal value ───────────────────────────────────────────────
    const agentMap = new Map<string, { name: string; deals: number; value: number; avatar: string }>()

    for (const deal of deals) {
      if (!deal.assigned_agent_id || !deal.assigned_agent_name) continue
      const existing = agentMap.get(deal.assigned_agent_id)
      const dealVal = Number(deal.deal_value ?? 0)
      if (existing) {
        existing.deals += 1
        existing.value += dealVal
      } else {
        const nameParts = deal.assigned_agent_name.split(" ")
        const avatar = nameParts.map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
        agentMap.set(deal.assigned_agent_id, {
          name: deal.assigned_agent_name,
          deals: 1,
          value: dealVal,
          avatar,
        })
      }
    }

    const topAgents = Array.from(agentMap.values())
      .sort((a, b) => b.value - a.value)
      .slice(0, 5)
      .map((a) => ({
        name: a.name,
        deals: a.deals,
        value: `NGN ${(a.value / 1_000_000).toFixed(0)}M`,
        avatar: a.avatar,
      }))

    return NextResponse.json({
      success: true,
      data: {
        kpis: {
          total_contacts: totalContacts,
          active_listings: activeListings,
          open_deals: openDeals,
          pipeline_value: pipelineValue,
        },
        deal_stages: dealStages,
        recent_activity: recentActivity,
        revenue_trend: revenueTrend,
        top_agents: topAgents,
      },
    })
  } catch (err) {
    console.error("GET /api/dashboard/summary", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

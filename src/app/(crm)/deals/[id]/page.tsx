"use client"

import { use } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  User,
  Building2,
  Calendar,
  TrendingUp,
  Pencil,
  Percent,
  Tag,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

// ---- Mock Data ----
const mockDeal = {
  id: "d1",
  deal_name: "Maitama 4-Bed Duplex - Emeka Obi",
  contact: { id: "1", name: "Emeka Obi", phone: "+2348012345678", type: "Buyer" },
  property: { id: "p2", title: "4-Bed Duplex, Maitama", location: "Maitama, Abuja", type: "Duplex" },
  deal_value: 145000000,
  stage: "Negotiation",
  expected_close_date: "30/04/2025",
  commission_percent: 5,
  commission_value: 7250000,
  assigned_agent: "Amaka Okonkwo",
  notes: "Client is motivated to close before end of April. Seller has agreed to drop price by NGN 5M. Awaiting final offer letter from buyer's solicitor.",
  created_at: "01/03/2025",
  updated_at: "10/03/2025",
}

const STAGE_ORDER = [
  "Inquiry",
  "Viewing Scheduled",
  "Viewing Done",
  "Negotiation",
  "Offer Made",
  "Closed Won",
  "Closed Lost",
]

const stageBadge: Record<string, string> = {
  Inquiry: "bg-slate-100 text-slate-600 border-slate-200",
  "Viewing Scheduled": "bg-blue-100 text-blue-700 border-blue-200",
  "Viewing Done": "bg-indigo-100 text-indigo-700 border-indigo-200",
  Negotiation: "bg-amber-100 text-amber-700 border-amber-200",
  "Offer Made": "bg-orange-100 text-orange-700 border-orange-200",
  "Closed Won": "bg-green-100 text-green-700 border-green-200",
  "Closed Lost": "bg-red-100 text-red-700 border-red-200",
}

function formatNGN(value: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value)
}

export default function DealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const deal = mockDeal

  const currentStageIndex = STAGE_ORDER.indexOf(deal.stage)
  const isClosedLost = deal.stage === "Closed Lost"

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild className="w-8 h-8">
            <Link href="/deals"><ArrowLeft className="w-4 h-4" /></Link>
          </Button>
          <div>
            <h1 className="text-xl font-bold text-foreground">{deal.deal_name}</h1>
            <p className="text-sm text-muted-foreground">Deal ID: {id}</p>
          </div>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/deals/${id}/edit`}>
            <Pencil className="w-4 h-4 mr-2" />Edit Deal
          </Link>
        </Button>
      </div>

      {/* Pipeline progress */}
      <Card className="border-border">
        <CardContent className="p-5">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">Deal Pipeline</p>
          <div className="flex items-center gap-1 flex-wrap">
            {STAGE_ORDER.filter((s) => s !== "Closed Lost").map((stage, i) => {
              const isActive = stage === deal.stage
              const isPast = !isClosedLost && i < currentStageIndex
              return (
                <div key={stage} className="flex items-center gap-1">
                  <div
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      isActive
                        ? stageBadge[stage] + " ring-2 ring-offset-1 ring-current font-semibold"
                        : isPast
                        ? "bg-green-50 text-green-600 border-green-200"
                        : "bg-muted text-muted-foreground border-border"
                    }`}
                  >
                    {stage}
                  </div>
                  {i < STAGE_ORDER.filter((s) => s !== "Closed Lost").length - 1 && (
                    <ChevronRight className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  )}
                </div>
              )
            })}
            {isClosedLost && (
              <div className="px-3 py-1.5 rounded-full text-xs font-semibold border bg-red-100 text-red-700 border-red-200">
                Closed Lost
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Deal info */}
        <div className="space-y-4">
          {/* Value card */}
          <Card className="border-border bg-[var(--brand-dim)]">
            <CardContent className="p-5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Deal Value</p>
              <p className="text-2xl font-bold text-foreground mt-1">{formatNGN(deal.deal_value)}</p>
              {deal.commission_percent && (
                <p className="text-sm text-muted-foreground mt-1">
                  Commission ({deal.commission_percent}%): {formatNGN(deal.commission_value)}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Details */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Deal Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Tag className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Stage</p>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border mt-0.5 ${stageBadge[deal.stage]}`}>
                    {deal.stage}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Expected Close</p>
                  <p className="text-sm font-medium text-foreground">{deal.expected_close_date ?? "Not set"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Percent className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Commission</p>
                  <p className="text-sm font-medium text-foreground">
                    {deal.commission_percent ? `${deal.commission_percent}%` : "Not set"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <User className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Assigned Agent</p>
                  <p className="text-sm font-medium text-foreground">{deal.assigned_agent ?? "Unassigned"}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p className="text-sm font-medium text-foreground">{deal.created_at}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Related records + notes */}
        <div className="lg:col-span-2 space-y-4">
          {/* Contact */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Contact</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[var(--brand-dim)] text-primary text-sm font-bold">
                    {deal.contact.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{deal.contact.name}</p>
                    <p className="text-xs text-muted-foreground">{deal.contact.type} &middot; {deal.contact.phone}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/contacts/${deal.contact.id}`}>View</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Property */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Property</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-[var(--brand-dim)]">
                    <Building2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{deal.property.title}</p>
                    <p className="text-xs text-muted-foreground">{deal.property.location} &middot; {deal.property.type}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/properties/${deal.property.id}`}>View</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Notes</CardTitle>
            </CardHeader>
            <CardContent>
              {deal.notes ? (
                <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{deal.notes}</p>
              ) : (
                <p className="text-sm text-muted-foreground italic">No notes added yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Handshake,
  MoreHorizontal,
  TrendingUp,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"

// ---- Types ----
export type Deal = {
  id: string
  deal_name: string
  contact: string
  property: string
  deal_value: number | null
  stage: "Inquiry" | "Viewing Scheduled" | "Viewing Done" | "Negotiation" | "Offer Made" | "Closed Won" | "Closed Lost"
  expected_close_date: string | null
  commission_percent: number | null
  assigned_agent: string | null
  created_at: string
}

// ---- Mock Data ----
const mockDeals: Deal[] = [
  { id: "d1", deal_name: "Maitama 4-Bed Duplex - Emeka Obi", contact: "Emeka Obi", property: "4-Bed Duplex, Maitama", deal_value: 145000000, stage: "Negotiation", expected_close_date: "30/04/2025", commission_percent: 5, assigned_agent: "Amaka Okonkwo", created_at: "2025-03-01" },
  { id: "d2", deal_name: "Wuse II Commercial - Tunde Adeyemi", contact: "Tunde Adeyemi", property: "Commercial Space, Wuse II", deal_value: 85000000, stage: "Offer Made", expected_close_date: "15/04/2025", commission_percent: 7, assigned_agent: "Chisom Eze", created_at: "2025-02-28" },
  { id: "d3", deal_name: "Garki 2-Bed - Fatima Bello", contact: "Fatima Bello", property: "2-Bed Apartment, Garki", deal_value: 3500000, stage: "Viewing Done", expected_close_date: "20/04/2025", commission_percent: 10, assigned_agent: "Bello Musa", created_at: "2025-02-25" },
  { id: "d4", deal_name: "Asokoro Land - Emeka Obi", contact: "Emeka Obi", property: "Land, Asokoro", deal_value: 80000000, stage: "Inquiry", expected_close_date: "15/05/2025", commission_percent: 5, assigned_agent: "Amaka Okonkwo", created_at: "2025-02-20" },
  { id: "d5", deal_name: "Jabi 5-Bed House - Blessing Nwosu", contact: "Blessing Nwosu", property: "5-Bed House, Jabi", deal_value: 220000000, stage: "Viewing Scheduled", expected_close_date: "01/06/2025", commission_percent: 5, assigned_agent: "Danladi Yusuf", created_at: "2025-02-18" },
  { id: "d6", deal_name: "Lifecamp Duplex - Ngozi Okafor", contact: "Ngozi Okafor", property: "3-Bed Duplex, Lifecamp", deal_value: null, stage: "Inquiry", expected_close_date: null, commission_percent: null, assigned_agent: "Bello Musa", created_at: "2025-02-15" },
  { id: "d7", deal_name: "Gwarinpa Land - Aisha Musa", contact: "Aisha Musa", property: "Land, Gwarinpa", deal_value: 55000000, stage: "Closed Won", expected_close_date: "10/03/2025", commission_percent: 5, assigned_agent: "Chisom Eze", created_at: "2025-02-10" },
]

const STAGE_ORDER = ["Inquiry", "Viewing Scheduled", "Viewing Done", "Negotiation", "Offer Made", "Closed Won", "Closed Lost"]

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
  if (value >= 1_000_000_000) return `NGN ${(value / 1_000_000_000).toFixed(1)}B`
  if (value >= 1_000_000) return `NGN ${(value / 1_000_000).toFixed(0)}M`
  return `NGN ${value.toLocaleString()}`
}

const PAGE_SIZE = 6

export default function DealsPage() {
  const [search, setSearch] = useState("")
  const [stageFilter, setStageFilter] = useState("all")
  const [agentFilter, setAgentFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [loading] = useState(false)

  const filtered = mockDeals.filter((d) => {
    const matchSearch =
      d.deal_name.toLowerCase().includes(search.toLowerCase()) ||
      d.contact.toLowerCase().includes(search.toLowerCase()) ||
      d.property.toLowerCase().includes(search.toLowerCase())
    const matchStage = stageFilter === "all" || d.stage === stageFilter
    const matchAgent = agentFilter === "all" || d.assigned_agent === agentFilter
    return matchSearch && matchStage && matchAgent
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const totalValue = filtered
    .filter((d) => d.stage !== "Closed Lost" && d.deal_value)
    .reduce((s, d) => s + (d.deal_value ?? 0), 0)

  const uniqueAgents = Array.from(new Set(mockDeals.map((d) => d.assigned_agent).filter(Boolean))) as string[]

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Deals</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {filtered.length} deal{filtered.length !== 1 ? "s" : ""} &middot; Pipeline: {formatNGN(totalValue)}
          </p>
        </div>
        <Button asChild>
          <Link href="/deals/new">
            <Plus className="w-4 h-4 mr-2" />
            New Deal
          </Link>
        </Button>
      </div>

      {/* Stage summary pills */}
      <div className="flex gap-2 flex-wrap">
        {STAGE_ORDER.map((stage) => {
          const count = mockDeals.filter((d) => d.stage === stage).length
          return (
            <button
              key={stage}
              onClick={() => { setStageFilter(stageFilter === stage ? "all" : stage); setPage(1) }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                stageFilter === stage
                  ? stageBadge[stage] + " ring-2 ring-offset-1 ring-current"
                  : stageBadge[stage] + " opacity-70 hover:opacity-100"
              }`}
            >
              {stage}
              <span className="font-bold">{count}</span>
            </button>
          )
        })}
      </div>

      {/* Filters */}
      <Card className="border-border">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search deals, contacts, properties..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                className="pl-9"
              />
            </div>
            <Select value={stageFilter} onValueChange={(v) => { setStageFilter(v); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Stage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All stages</SelectItem>
                {STAGE_ORDER.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={agentFilter} onValueChange={(v) => { setAgentFilter(v); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="Agent" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All agents</SelectItem>
                {uniqueAgents.map((a) => (
                  <SelectItem key={a} value={a}>{a}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-border">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="font-semibold">Deal</TableHead>
                <TableHead className="font-semibold">Stage</TableHead>
                <TableHead className="font-semibold">Value</TableHead>
                <TableHead className="font-semibold hidden md:table-cell">Commission</TableHead>
                <TableHead className="font-semibold hidden lg:table-cell">Expected Close</TableHead>
                <TableHead className="font-semibold hidden lg:table-cell">Agent</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <TableRow key={i}>
                    {[...Array(7)].map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-muted">
                        <Handshake className="w-6 h-6 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">No deals found</p>
                        <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or create a new deal.</p>
                      </div>
                      <Button asChild size="sm">
                        <Link href="/deals/new"><Plus className="w-4 h-4 mr-1" /> New Deal</Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((deal) => (
                  <TableRow key={deal.id} className="hover:bg-muted/30 cursor-pointer">
                    <TableCell>
                      <Link href={`/deals/${deal.id}`} className="block">
                        <p className="font-medium text-foreground hover:text-primary transition-colors">{deal.deal_name}</p>
                        <p className="text-xs text-muted-foreground">{deal.contact} &middot; {deal.property}</p>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${stageBadge[deal.stage]}`}>
                        {deal.stage}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm font-semibold text-foreground">
                      {deal.deal_value ? formatNGN(deal.deal_value) : "--"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden md:table-cell">
                      {deal.commission_percent ? `${deal.commission_percent}%` : "--"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden lg:table-cell">
                      {deal.expected_close_date ?? "--"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden lg:table-cell">
                      {deal.assigned_agent ?? "--"}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="w-8 h-8">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/deals/${deal.id}`}>View details</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/deals/${deal.id}/edit`}>Edit</Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {filtered.length > PAGE_SIZE && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Showing {(page - 1) * PAGE_SIZE + 1}&#8211;{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" className="w-8 h-8" onClick={() => setPage(page - 1)} disabled={page === 1}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm font-medium">{page} / {totalPages}</span>
              <Button variant="outline" size="icon" className="w-8 h-8" onClick={() => setPage(page + 1)} disabled={page === totalPages}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}

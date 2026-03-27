"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Plus,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Users,
  MoreHorizontal,
  ArrowUpDown,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"

// ---- Types ----
export type Contact = {
  id: string
  full_name: string
  email: string | null
  phone: string
  contact_type: "Buyer" | "Seller" | "Tenant" | "Landlord" | "Other"
  company: string | null
  source: "Referral" | "Website" | "Walk-in" | "Social Media" | "Agent"
  assigned_agent: string | null
  created_at: string
}

// ---- Mock Data ----
const mockContacts: Contact[] = [
  { id: "1", full_name: "Emeka Obi", email: "emeka.obi@gmail.com", phone: "+2348012345678", contact_type: "Buyer", company: null, source: "Website", assigned_agent: "Amaka Okonkwo", created_at: "2025-03-01" },
  { id: "2", full_name: "Fatima Bello", email: "fatima.bello@yahoo.com", phone: "+2348023456789", contact_type: "Tenant", company: null, source: "Referral", assigned_agent: "Bello Musa", created_at: "2025-03-03" },
  { id: "3", full_name: "Chukwudi Eze", email: null, phone: "+2348034567890", contact_type: "Landlord", company: "Eze Holdings", source: "Walk-in", assigned_agent: "Amaka Okonkwo", created_at: "2025-02-28" },
  { id: "4", full_name: "Aisha Musa", email: "aisha.musa@outlook.com", phone: "+2348045678901", contact_type: "Seller", company: null, source: "Agent", assigned_agent: "Chisom Eze", created_at: "2025-02-25" },
  { id: "5", full_name: "Tunde Adeyemi", email: "tunde@adeyemigroup.ng", phone: "+2348056789012", contact_type: "Buyer", company: "Adeyemi Group", source: "Social Media", assigned_agent: "Danladi Yusuf", created_at: "2025-02-20" },
  { id: "6", full_name: "Ngozi Okafor", email: "ngozi.okafor@gmail.com", phone: "+2348067890123", contact_type: "Tenant", company: null, source: "Website", assigned_agent: "Bello Musa", created_at: "2025-02-18" },
  { id: "7", full_name: "Ibrahim Sule", email: "ibrahim.sule@hotmail.com", phone: "+2348078901234", contact_type: "Landlord", company: "Sule Properties", source: "Referral", assigned_agent: "Amaka Okonkwo", created_at: "2025-02-15" },
  { id: "8", full_name: "Blessing Nwosu", email: null, phone: "+2348089012345", contact_type: "Buyer", company: null, source: "Walk-in", assigned_agent: "Chisom Eze", created_at: "2025-02-10" },
]

const contactTypeBadge: Record<string, string> = {
  Buyer: "bg-blue-100 text-blue-700 border-blue-200",
  Seller: "bg-purple-100 text-purple-700 border-purple-200",
  Tenant: "bg-green-100 text-green-700 border-green-200",
  Landlord: "bg-amber-100 text-amber-700 border-amber-200",
  Other: "bg-slate-100 text-slate-600 border-slate-200",
}

const PAGE_SIZE = 6

export default function ContactsPage() {
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [sourceFilter, setSourceFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [loading] = useState(false)

  const filtered = mockContacts.filter((c) => {
    const matchSearch =
      c.full_name.toLowerCase().includes(search.toLowerCase()) ||
      (c.email ?? "").toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search)
    const matchType = typeFilter === "all" || c.contact_type === typeFilter
    const matchSource = sourceFilter === "all" || c.source === sourceFilter
    return matchSearch && matchType && matchSource
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Contacts</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {filtered.length} contact{filtered.length !== 1 ? "s" : ""} found
          </p>
        </div>
        <Button asChild>
          <Link href="/contacts/new">
            <Plus className="w-4 h-4 mr-2" />
            Add Contact
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-border">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email or phone..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                className="pl-9"
              />
            </div>
            <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-44">
                <Filter className="w-3.5 h-3.5 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Contact type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="Buyer">Buyer</SelectItem>
                <SelectItem value="Seller">Seller</SelectItem>
                <SelectItem value="Tenant">Tenant</SelectItem>
                <SelectItem value="Landlord">Landlord</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sourceFilter} onValueChange={(v) => { setSourceFilter(v); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="Source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All sources</SelectItem>
                <SelectItem value="Referral">Referral</SelectItem>
                <SelectItem value="Website">Website</SelectItem>
                <SelectItem value="Walk-in">Walk-in</SelectItem>
                <SelectItem value="Social Media">Social Media</SelectItem>
                <SelectItem value="Agent">Agent</SelectItem>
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
                <TableHead className="font-semibold">
                  <div className="flex items-center gap-1">
                    Name <ArrowUpDown className="w-3 h-3" />
                  </div>
                </TableHead>
                <TableHead className="font-semibold">Phone</TableHead>
                <TableHead className="font-semibold">Type</TableHead>
                <TableHead className="font-semibold hidden md:table-cell">Company</TableHead>
                <TableHead className="font-semibold hidden lg:table-cell">Source</TableHead>
                <TableHead className="font-semibold hidden lg:table-cell">Assigned Agent</TableHead>
                <TableHead className="font-semibold hidden md:table-cell">Added</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <TableRow key={i}>
                    {[...Array(8)].map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-muted">
                        <Users className="w-6 h-6 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">No contacts found</p>
                        <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or add a new contact.</p>
                      </div>
                      <Button asChild size="sm">
                        <Link href="/contacts/new">
                          <Plus className="w-4 h-4 mr-1" /> Add Contact
                        </Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((contact) => (
                  <TableRow key={contact.id} className="hover:bg-muted/30 cursor-pointer">
                    <TableCell>
                      <Link href={`/contacts/${contact.id}`} className="block">
                        <p className="font-medium text-foreground hover:text-primary transition-colors">{contact.full_name}</p>
                        <p className="text-xs text-muted-foreground">{contact.email ?? "No email"}</p>
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{contact.phone}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${contactTypeBadge[contact.contact_type]}`}>
                        {contact.contact_type}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{contact.company ?? "--"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden lg:table-cell">{contact.source}</TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden lg:table-cell">{contact.assigned_agent ?? "--"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{contact.created_at}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="w-8 h-8">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/contacts/${contact.id}`}>View details</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/contacts/${contact.id}/edit`}>Edit</Link>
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

        {/* Pagination */}
        {filtered.length > PAGE_SIZE && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Showing {(page - 1) * PAGE_SIZE + 1}&#8211;{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="w-8 h-8"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm font-medium">{page} / {totalPages}</span>
              <Button
                variant="outline"
                size="icon"
                className="w-8 h-8"
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}

"use client"

import { use } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  User,
  Tag,
  Calendar,
  Pencil,
  Handshake,
  MapPin,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

// ---- Mock Data ----
const mockContact = {
  id: "1",
  full_name: "Emeka Obi",
  email: "emeka.obi@gmail.com",
  phone: "+2348012345678",
  contact_type: "Buyer",
  company: null as string | null,
  source: "Website",
  notes: "Interested in 3-4 bedroom properties in Maitama and Asokoro. Budget up to NGN 150M. Prefers gated estates.",
  assigned_agent: "Amaka Okonkwo",
  created_at: "01/03/2025",
  updated_at: "10/03/2025",
}

const mockDeals = [
  {
    id: "d1",
    deal_name: "Maitama 4-Bed Duplex - Emeka Obi",
    property: "4-Bed Duplex, Maitama",
    stage: "Negotiation",
    deal_value: 145000000,
    expected_close: "30/04/2025",
  },
  {
    id: "d2",
    deal_name: "Asokoro Land - Emeka Obi",
    property: "Land, Asokoro",
    stage: "Inquiry",
    deal_value: 80000000,
    expected_close: "15/05/2025",
  },
]

const stageBadge: Record<string, string> = {
  Inquiry: "bg-slate-100 text-slate-600",
  "Viewing Scheduled": "bg-blue-100 text-blue-700",
  "Viewing Done": "bg-indigo-100 text-indigo-700",
  Negotiation: "bg-amber-100 text-amber-700",
  "Offer Made": "bg-orange-100 text-orange-700",
  "Closed Won": "bg-green-100 text-green-700",
  "Closed Lost": "bg-red-100 text-red-700",
}

const contactTypeBadge: Record<string, string> = {
  Buyer: "bg-blue-100 text-blue-700 border-blue-200",
  Seller: "bg-purple-100 text-purple-700 border-purple-200",
  Tenant: "bg-green-100 text-green-700 border-green-200",
  Landlord: "bg-amber-100 text-amber-700 border-amber-200",
  Other: "bg-slate-100 text-slate-600 border-slate-200",
}

function formatNGN(value: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value)
}

export default function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const contact = mockContact // In production: fetch by id

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Back + actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild className="w-8 h-8">
            <Link href="/contacts">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{contact.full_name}</h1>
            <p className="text-sm text-muted-foreground">Contact ID: {id}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/contacts/${id}/edit`}>
              <Pencil className="w-4 h-4 mr-2" />
              Edit
            </Link>
          </Button>
          <Button size="sm" asChild>
            <Link href={`/deals/new?contact=${id}`}>
              <Handshake className="w-4 h-4 mr-2" />
              New Deal
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Contact info */}
        <div className="space-y-4">
          {/* Avatar + type */}
          <Card className="border-border">
            <CardContent className="p-6">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-[var(--brand-dim)] text-primary text-xl font-bold">
                  {contact.full_name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">{contact.full_name}</h2>
                  {contact.company && (
                    <p className="text-sm text-muted-foreground">{contact.company}</p>
                  )}
                </div>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${contactTypeBadge[contact.contact_type]}`}>
                  {contact.contact_type}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Details */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Contact Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="text-sm font-medium text-foreground">{contact.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="text-sm font-medium text-foreground">{contact.email ?? "Not provided"}</p>
                </div>
              </div>
              {contact.company && (
                <div className="flex items-start gap-3">
                  <Building2 className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Company</p>
                    <p className="text-sm font-medium text-foreground">{contact.company}</p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <Tag className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Source</p>
                  <p className="text-sm font-medium text-foreground">{contact.source}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <User className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Assigned Agent</p>
                  <p className="text-sm font-medium text-foreground">{contact.assigned_agent ?? "Unassigned"}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Added</p>
                  <p className="text-sm font-medium text-foreground">{contact.created_at}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Tabs */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="deals">
            <TabsList className="w-full">
              <TabsTrigger value="deals" className="flex-1">Deals ({mockDeals.length})</TabsTrigger>
              <TabsTrigger value="notes" className="flex-1">Notes</TabsTrigger>
            </TabsList>

            <TabsContent value="deals" className="mt-4">
              <Card className="border-border">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/40 hover:bg-muted/40">
                        <TableHead className="font-semibold">Deal</TableHead>
                        <TableHead className="font-semibold">Stage</TableHead>
                        <TableHead className="font-semibold">Value</TableHead>
                        <TableHead className="font-semibold hidden md:table-cell">Expected Close</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockDeals.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="py-12 text-center">
                            <p className="text-muted-foreground text-sm">No deals yet.</p>
                            <Button asChild size="sm" className="mt-3">
                              <Link href={`/deals/new?contact=${id}`}>Create first deal</Link>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ) : (
                        mockDeals.map((deal) => (
                          <TableRow key={deal.id} className="hover:bg-muted/30">
                            <TableCell>
                              <Link href={`/deals/${deal.id}`} className="font-medium text-foreground hover:text-primary transition-colors text-sm">
                                {deal.deal_name}
                              </Link>
                              <p className="text-xs text-muted-foreground">{deal.property}</p>
                            </TableCell>
                            <TableCell>
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${stageBadge[deal.stage]}`}>
                                {deal.stage}
                              </span>
                            </TableCell>
                            <TableCell className="text-sm font-medium">{formatNGN(deal.deal_value)}</TableCell>
                            <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{deal.expected_close}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="notes" className="mt-4">
              <Card className="border-border">
                <CardContent className="p-6">
                  {contact.notes ? (
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{contact.notes}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">No notes added yet.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

"use client"

import { use } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  MapPin,
  BedDouble,
  Bath,
  Ruler,
  User,
  Tag,
  Calendar,
  Pencil,
  Handshake,
  Building2,
  TrendingUp,
} from "lucide-react"
import { Button } from "@/components/ui/button"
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
const mockProperty = {
  id: "p1",
  title: "3-Bed Apartment in Maitama",
  property_type: "Apartment",
  listing_type: "Sale",
  price: 95000000,
  location: "Maitama, Abuja",
  bedrooms: 3,
  bathrooms: 2,
  size_sqm: 180,
  status: "Available",
  description: "A beautifully finished 3-bedroom apartment in the heart of Maitama. Features include a modern kitchen, spacious living areas, fitted wardrobes, 24-hour security, and a dedicated parking space. Located minutes from major embassies and business districts.",
  owner: "Chukwudi Eze",
  assigned_agent: "Amaka Okonkwo",
  created_at: "10/02/2025",
  updated_at: "05/03/2025",
}

const mockDeals = [
  {
    id: "d1",
    deal_name: "Maitama 3-Bed - Emeka Obi",
    contact: "Emeka Obi",
    stage: "Negotiation",
    deal_value: 92000000,
    expected_close: "30/04/2025",
  },
]

const statusBadge: Record<string, string> = {
  Available: "bg-green-100 text-green-700 border-green-200",
  "Under Offer": "bg-amber-100 text-amber-700 border-amber-200",
  Sold: "bg-slate-100 text-slate-600 border-slate-200",
  Rented: "bg-blue-100 text-blue-700 border-blue-200",
  "Off Market": "bg-red-100 text-red-600 border-red-200",
}

const stageBadge: Record<string, string> = {
  Inquiry: "bg-slate-100 text-slate-600",
  "Viewing Scheduled": "bg-blue-100 text-blue-700",
  "Viewing Done": "bg-indigo-100 text-indigo-700",
  Negotiation: "bg-amber-100 text-amber-700",
  "Offer Made": "bg-orange-100 text-orange-700",
  "Closed Won": "bg-green-100 text-green-700",
  "Closed Lost": "bg-red-100 text-red-700",
}

function formatNGN(value: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value)
}

export default function PropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const property = mockProperty

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild className="w-8 h-8">
            <Link href="/properties"><ArrowLeft className="w-4 h-4" /></Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{property.title}</h1>
            <p className="text-sm text-muted-foreground">Property ID: {id}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/properties/${id}/edit`}>
              <Pencil className="w-4 h-4 mr-2" />Edit
            </Link>
          </Button>
          <Button size="sm" asChild>
            <Link href={`/deals/new?property=${id}`}>
              <Handshake className="w-4 h-4 mr-2" />New Deal
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left panel */}
        <div className="space-y-4">
          {/* Image placeholder */}
          <Card className="border-border overflow-hidden">
            <div className="h-48 bg-gradient-to-br from-[var(--brand-dim)] to-muted flex items-center justify-center">
              <Building2 className="w-16 h-16 text-primary/30" />
            </div>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${statusBadge[property.status]}`}>
                  {property.status}
                </span>
                <span className="text-xs text-muted-foreground">{property.listing_type}</span>
              </div>
              <p className="text-xl font-bold text-foreground mt-3">{formatNGN(property.price)}</p>
            </CardContent>
          </Card>

          {/* Specs */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Property Specs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="text-sm font-medium text-foreground">{property.location}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Building2 className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Property Type</p>
                  <p className="text-sm font-medium text-foreground">{property.property_type}</p>
                </div>
              </div>
              {property.bedrooms > 0 && (
                <div className="flex items-center gap-3">
                  <BedDouble className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Bedrooms</p>
                    <p className="text-sm font-medium text-foreground">{property.bedrooms}</p>
                  </div>
                </div>
              )}
              {property.bathrooms > 0 && (
                <div className="flex items-center gap-3">
                  <Bath className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Bathrooms</p>
                    <p className="text-sm font-medium text-foreground">{property.bathrooms}</p>
                  </div>
                </div>
              )}
              {property.size_sqm && (
                <div className="flex items-center gap-3">
                  <Ruler className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Size</p>
                    <p className="text-sm font-medium text-foreground">{property.size_sqm} m²</p>
                  </div>
                </div>
              )}
              <Separator />
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Owner</p>
                  <p className="text-sm font-medium text-foreground">{property.owner ?? "Not set"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Tag className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Assigned Agent</p>
                  <p className="text-sm font-medium text-foreground">{property.assigned_agent ?? "Unassigned"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Listed</p>
                  <p className="text-sm font-medium text-foreground">{property.created_at}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Tabs */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="description">
            <TabsList className="w-full">
              <TabsTrigger value="description" className="flex-1">Description</TabsTrigger>
              <TabsTrigger value="deals" className="flex-1">Deals ({mockDeals.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="mt-4">
              <Card className="border-border">
                <CardContent className="p-6">
                  {property.description ? (
                    <p className="text-sm text-foreground leading-relaxed">{property.description}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">No description added yet.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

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
                            <p className="text-muted-foreground text-sm">No deals linked to this property.</p>
                            <Button asChild size="sm" className="mt-3">
                              <Link href={`/deals/new?property=${id}`}>Create deal</Link>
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
                              <p className="text-xs text-muted-foreground">{deal.contact}</p>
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
          </Tabs>
        </div>
      </div>
    </div>
  )
}

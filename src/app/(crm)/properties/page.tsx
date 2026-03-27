"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Plus,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Building2,
  MoreHorizontal,
  BedDouble,
  Bath,
  Ruler,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
export type Property = {
  id: string
  title: string
  property_type: "Apartment" | "House" | "Duplex" | "Land" | "Commercial" | "Warehouse"
  listing_type: "Sale" | "Rent" | "Lease" | "Shortlet"
  price: number
  location: string
  bedrooms: number
  bathrooms: number
  size_sqm: number | null
  status: "Available" | "Under Offer" | "Sold" | "Rented" | "Off Market"
  assigned_agent: string | null
  created_at: string
}

// ---- Mock Data ----
const mockProperties: Property[] = [
  { id: "p1", title: "3-Bed Apartment in Maitama", property_type: "Apartment", listing_type: "Sale", price: 95000000, location: "Maitama, Abuja", bedrooms: 3, bathrooms: 2, size_sqm: 180, status: "Available", assigned_agent: "Amaka Okonkwo", created_at: "2025-02-10" },
  { id: "p2", title: "4-Bed Duplex, Asokoro", property_type: "Duplex", listing_type: "Sale", price: 145000000, location: "Asokoro, Abuja", bedrooms: 4, bathrooms: 4, size_sqm: 320, status: "Under Offer", assigned_agent: "Bello Musa", created_at: "2025-02-12" },
  { id: "p3", title: "Commercial Space, Wuse II", property_type: "Commercial", listing_type: "Lease", price: 12000000, location: "Wuse II, Abuja", bedrooms: 0, bathrooms: 2, size_sqm: 250, status: "Available", assigned_agent: "Chisom Eze", created_at: "2025-02-15" },
  { id: "p4", title: "Land, Gwarinpa", property_type: "Land", listing_type: "Sale", price: 55000000, location: "Gwarinpa, Abuja", bedrooms: 0, bathrooms: 0, size_sqm: 600, status: "Available", assigned_agent: "Danladi Yusuf", created_at: "2025-02-18" },
  { id: "p5", title: "2-Bed Apartment, Garki", property_type: "Apartment", listing_type: "Rent", price: 3500000, location: "Garki, Abuja", bedrooms: 2, bathrooms: 2, size_sqm: 120, status: "Rented", assigned_agent: "Amaka Okonkwo", created_at: "2025-02-20" },
  { id: "p6", title: "5-Bed House, Jabi", property_type: "House", listing_type: "Sale", price: 220000000, location: "Jabi, Abuja", bedrooms: 5, bathrooms: 5, size_sqm: 450, status: "Available", assigned_agent: "Bello Musa", created_at: "2025-02-22" },
  { id: "p7", title: "Warehouse, Kubwa", property_type: "Warehouse", listing_type: "Lease", price: 8000000, location: "Kubwa, Abuja", bedrooms: 0, bathrooms: 1, size_sqm: 800, status: "Off Market", assigned_agent: "Chisom Eze", created_at: "2025-02-25" },
  { id: "p8", title: "3-Bed Duplex, Lifecamp", property_type: "Duplex", listing_type: "Shortlet", price: 250000, location: "Lifecamp, Abuja", bedrooms: 3, bathrooms: 3, size_sqm: 200, status: "Available", assigned_agent: "Danladi Yusuf", created_at: "2025-03-01" },
]

const statusBadge: Record<string, string> = {
  Available: "bg-green-100 text-green-700 border-green-200",
  "Under Offer": "bg-amber-100 text-amber-700 border-amber-200",
  Sold: "bg-slate-100 text-slate-600 border-slate-200",
  Rented: "bg-blue-100 text-blue-700 border-blue-200",
  "Off Market": "bg-red-100 text-red-600 border-red-200",
}

const listingTypeBadge: Record<string, string> = {
  Sale: "bg-purple-100 text-purple-700",
  Rent: "bg-blue-100 text-blue-700",
  Lease: "bg-indigo-100 text-indigo-700",
  Shortlet: "bg-orange-100 text-orange-700",
}

function formatNGN(value: number) {
  if (value >= 1_000_000_000) return `NGN ${(value / 1_000_000_000).toFixed(1)}B`
  if (value >= 1_000_000) return `NGN ${(value / 1_000_000).toFixed(0)}M`
  if (value >= 1_000) return `NGN ${(value / 1_000).toFixed(0)}K`
  return `NGN ${value.toLocaleString()}`
}

const PAGE_SIZE = 6

export default function PropertiesPage() {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [listingFilter, setListingFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [loading] = useState(false)

  const filtered = mockProperties.filter((p) => {
    const matchSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === "all" || p.status === statusFilter
    const matchType = typeFilter === "all" || p.property_type === typeFilter
    const matchListing = listingFilter === "all" || p.listing_type === listingFilter
    return matchSearch && matchStatus && matchType && matchListing
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Properties</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {filtered.length} listing{filtered.length !== 1 ? "s" : ""} found
          </p>
        </div>
        <Button asChild>
          <Link href="/properties/new">
            <Plus className="w-4 h-4 mr-2" />
            Add Property
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-border">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by title or location..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="Available">Available</SelectItem>
                <SelectItem value="Under Offer">Under Offer</SelectItem>
                <SelectItem value="Sold">Sold</SelectItem>
                <SelectItem value="Rented">Rented</SelectItem>
                <SelectItem value="Off Market">Off Market</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Property type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="Apartment">Apartment</SelectItem>
                <SelectItem value="House">House</SelectItem>
                <SelectItem value="Duplex">Duplex</SelectItem>
                <SelectItem value="Land">Land</SelectItem>
                <SelectItem value="Commercial">Commercial</SelectItem>
                <SelectItem value="Warehouse">Warehouse</SelectItem>
              </SelectContent>
            </Select>
            <Select value={listingFilter} onValueChange={(v) => { setListingFilter(v); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-36">
                <SelectValue placeholder="Listing type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All listings</SelectItem>
                <SelectItem value="Sale">Sale</SelectItem>
                <SelectItem value="Rent">Rent</SelectItem>
                <SelectItem value="Lease">Lease</SelectItem>
                <SelectItem value="Shortlet">Shortlet</SelectItem>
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
                <TableHead className="font-semibold">Property</TableHead>
                <TableHead className="font-semibold">Price</TableHead>
                <TableHead className="font-semibold">Status</TableHead>
                <TableHead className="font-semibold hidden md:table-cell">Listing</TableHead>
                <TableHead className="font-semibold hidden lg:table-cell">Specs</TableHead>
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
                        <Building2 className="w-6 h-6 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">No properties found</p>
                        <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or add a new listing.</p>
                      </div>
                      <Button asChild size="sm">
                        <Link href="/properties/new">
                          <Plus className="w-4 h-4 mr-1" /> Add Property
                        </Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((property) => (
                  <TableRow key={property.id} className="hover:bg-muted/30 cursor-pointer">
                    <TableCell>
                      <Link href={`/properties/${property.id}`} className="block">
                        <p className="font-medium text-foreground hover:text-primary transition-colors">{property.title}</p>
                        <p className="text-xs text-muted-foreground">{property.location} &middot; {property.property_type}</p>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm font-semibold text-foreground">{formatNGN(property.price)}</p>
                      {property.listing_type === "Rent" || property.listing_type === "Shortlet" ? (
                        <p className="text-xs text-muted-foreground">/yr</p>
                      ) : null}
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${statusBadge[property.status]}`}>
                        {property.status}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${listingTypeBadge[property.listing_type]}`}>
                        {property.listing_type}
                      </span>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        {property.bedrooms > 0 && (
                          <span className="flex items-center gap-1">
                            <BedDouble className="w-3.5 h-3.5" />{property.bedrooms}
                          </span>
                        )}
                        {property.bathrooms > 0 && (
                          <span className="flex items-center gap-1">
                            <Bath className="w-3.5 h-3.5" />{property.bathrooms}
                          </span>
                        )}
                        {property.size_sqm && (
                          <span className="flex items-center gap-1">
                            <Ruler className="w-3.5 h-3.5" />{property.size_sqm}m²
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden lg:table-cell">{property.assigned_agent ?? "--"}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="w-8 h-8">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/properties/${property.id}`}>View details</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/properties/${property.id}/edit`}>Edit</Link>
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

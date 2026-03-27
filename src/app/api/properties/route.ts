import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createServerClient } from "@/lib/supabase/server"
import {
  getAllProperties,
  createProperty,
} from "@/lib/db/queries/properties"

const createPropertySchema = z.object({
  title: z.string().min(3, "Title is required"),
  property_type: z.enum(["Apartment", "House", "Duplex", "Land", "Commercial", "Warehouse"]),
  listing_type: z.enum(["Sale", "Rent", "Lease", "Shortlet"]),
  price: z.string().min(1, "Price is required"),
  location: z.string().min(2, "Location is required"),
  bedrooms: z.number().int().min(0).default(0),
  bathrooms: z.number().int().min(0).default(0),
  size_sqm: z.string().optional().nullable(),
  status: z.enum(["Available", "Under Offer", "Sold", "Rented", "Off Market"]).default("Available"),
  description: z.string().optional().nullable(),
  images: z.array(z.string()).optional().nullable(),
  owner_id: z.string().uuid().optional().nullable(),
  assigned_agent_id: z.string().uuid().optional().nullable(),
  custom_fields: z.record(z.unknown()).optional().nullable(),
})

// GET /api/properties
// Query params: search, status, property_type, listing_type, page, page_size, minimal
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") ?? ""
    const status = searchParams.get("status") ?? ""
    const propertyType = searchParams.get("property_type") ?? ""
    const listingType = searchParams.get("listing_type") ?? ""
    const page = Math.max(1, Number(searchParams.get("page") ?? "1"))
    const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("page_size") ?? "20")))
    const minimal = searchParams.get("minimal") === "true"

    let rows = await getAllProperties()

    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q)
      )
    }
    if (status) rows = rows.filter((p) => p.status === status)
    if (propertyType) rows = rows.filter((p) => p.property_type === propertyType)
    if (listingType) rows = rows.filter((p) => p.listing_type === listingType)

    const total = rows.length

    // Minimal mode for dropdowns
    if (minimal) {
      return NextResponse.json({
        success: true,
        data: rows.map((p) => ({ id: p.id, title: p.title })),
      })
    }

    const paginated = rows.slice((page - 1) * pageSize, page * pageSize)

    return NextResponse.json({
      success: true,
      data: paginated.map((p) => ({
        id: p.id,
        title: p.title,
        property_type: p.property_type,
        listing_type: p.listing_type,
        price: p.price,
        location: p.location,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        size_sqm: p.size_sqm,
        status: p.status,
        assigned_agent: p.assigned_agent_name ?? null,
        created_at: p.created_at,
      })),
      total,
      page,
      page_size: pageSize,
    })
  } catch (err) {
    console.error("GET /api/properties", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/properties
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const body = await request.json()
    const parsed = createPropertySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const created = await createProperty(parsed.data)
    return NextResponse.json({ success: true, data: { id: created.id } }, { status: 201 })
  } catch (err) {
    console.error("POST /api/properties", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

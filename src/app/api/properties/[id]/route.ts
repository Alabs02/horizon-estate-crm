import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createServerClient } from "@/lib/supabase/server"
import {
  getPropertyById,
  updateProperty,
  deleteProperty,
} from "@/lib/db/queries/properties"
import { getDealsByProperty } from "@/lib/db/queries/deals"

const updatePropertySchema = z.object({
  title: z.string().min(3).optional(),
  property_type: z.enum(["Apartment", "House", "Duplex", "Land", "Commercial", "Warehouse"]).optional(),
  listing_type: z.enum(["Sale", "Rent", "Lease", "Shortlet"]).optional(),
  price: z.string().optional(),
  location: z.string().min(2).optional(),
  bedrooms: z.number().int().min(0).optional(),
  bathrooms: z.number().int().min(0).optional(),
  size_sqm: z.string().optional().nullable(),
  status: z.enum(["Available", "Under Offer", "Sold", "Rented", "Off Market"]).optional(),
  description: z.string().optional().nullable(),
  images: z.array(z.string()).optional().nullable(),
  owner_id: z.string().uuid().optional().nullable(),
  assigned_agent_id: z.string().uuid().optional().nullable(),
  custom_fields: z.record(z.unknown()).optional().nullable(),
})

// GET /api/properties/[id]
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const { id } = await params
    const property = await getPropertyById(id)
    if (!property) return NextResponse.json({ success: false, error: "Property not found" }, { status: 404 })

    // Fetch linked deals for the detail page
    const dealRows = await getDealsByProperty(id)

    return NextResponse.json({
      success: true,
      data: {
        id: property.id,
        title: property.title,
        property_type: property.property_type,
        listing_type: property.listing_type,
        price: property.price,
        location: property.location,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        size_sqm: property.size_sqm,
        status: property.status,
        description: property.description,
        images: property.images,
        owner: property.owner_name ?? null,
        owner_id: property.owner_id,
        assigned_agent: property.assigned_agent_name ?? null,
        assigned_agent_id: property.assigned_agent_id,
        created_at: property.created_at,
        updated_at: property.updated_at,
        deals: dealRows.map((d) => ({
          id: d.id,
          deal_name: d.deal_name,
          contact: d.contact_name ?? "Unknown contact",
          stage: d.stage,
          deal_value: d.deal_value,
          expected_close: d.expected_close_date,
        })),
      },
    })
  } catch (err) {
    console.error("GET /api/properties/[id]", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// PUT /api/properties/[id]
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
    const parsed = updatePropertySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const updated = await updateProperty(id, parsed.data)
    if (!updated) return NextResponse.json({ success: false, error: "Property not found" }, { status: 404 })

    return NextResponse.json({ success: true, data: updated })
  } catch (err) {
    console.error("PUT /api/properties/[id]", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// DELETE /api/properties/[id] — soft delete
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const { id } = await params
    const deleted = await deleteProperty(id)
    if (!deleted) return NextResponse.json({ success: false, error: "Property not found" }, { status: 404 })

    return NextResponse.json({ success: true, data: { id: deleted.id } })
  } catch (err) {
    console.error("DELETE /api/properties/[id]", err)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

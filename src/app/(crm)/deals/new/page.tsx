"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const dealSchema = z.object({
  deal_name: z.string().min(3, "Deal name is required"),
  contact_id: z.string().min(1, "Contact is required"),
  property_id: z.string().min(1, "Property is required"),
  deal_value: z.string().optional(),
  stage: z.enum(["Inquiry", "Viewing Scheduled", "Viewing Done", "Negotiation", "Offer Made", "Closed Won", "Closed Lost"]),
  expected_close_date: z.string().optional(),
  commission_percent: z.string().optional(),
  assigned_agent_id: z.string().optional(),
  notes: z.string().optional(),
})

type DealFormValues = z.infer<typeof dealSchema>

const mockContacts = [
  { id: "1", name: "Emeka Obi (Buyer)" },
  { id: "2", name: "Fatima Bello (Tenant)" },
  { id: "4", name: "Aisha Musa (Seller)" },
  { id: "5", name: "Tunde Adeyemi (Buyer)" },
  { id: "6", name: "Ngozi Okafor (Tenant)" },
  { id: "8", name: "Blessing Nwosu (Buyer)" },
]

const mockProperties = [
  { id: "p1", name: "3-Bed Apartment, Maitama" },
  { id: "p2", name: "4-Bed Duplex, Asokoro" },
  { id: "p3", name: "Commercial Space, Wuse II" },
  { id: "p4", name: "Land, Gwarinpa" },
  { id: "p5", name: "2-Bed Apartment, Garki" },
  { id: "p6", name: "5-Bed House, Jabi" },
]

const mockAgents = [
  { id: "a1", name: "Amaka Okonkwo" },
  { id: "a2", name: "Bello Musa" },
  { id: "a3", name: "Chisom Eze" },
  { id: "a4", name: "Danladi Yusuf" },
]

export default function NewDealPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<DealFormValues>({
    resolver: zodResolver(dealSchema),
    defaultValues: {
      deal_name: "",
      contact_id: "",
      property_id: "",
      deal_value: "",
      stage: "Inquiry",
      expected_close_date: "",
      commission_percent: "",
      assigned_agent_id: "",
      notes: "",
    },
  })

  async function onSubmit(values: DealFormValues) {
    setIsLoading(true)
    try {
      // POST /api/deals
      await new Promise((r) => setTimeout(r, 800))
      toast.success("Deal created successfully!")
      router.push("/deals")
    } catch {
      toast.error("Failed to create deal. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild className="w-8 h-8">
          <Link href="/deals"><ArrowLeft className="w-4 h-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">New Deal</h1>
          <p className="text-sm text-muted-foreground">Create a new deal in the pipeline</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Core info */}
          <Card className="border-border">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Deal Information</CardTitle>
              <CardDescription>Name, contact, and property</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="deal_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Deal Name <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Maitama 3-Bed - Emeka Obi" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="contact_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact <span className="text-destructive">*</span></FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select contact" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {mockContacts.map((c) => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="property_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Property <span className="text-destructive">*</span></FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select property" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {mockProperties.map((p) => (
                            <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Pipeline */}
          <Card className="border-border">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Pipeline &amp; Financials</CardTitle>
              <CardDescription>Stage, value, commission, and timeline</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="stage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Stage <span className="text-destructive">*</span></FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="Inquiry">Inquiry</SelectItem>
                          <SelectItem value="Viewing Scheduled">Viewing Scheduled</SelectItem>
                          <SelectItem value="Viewing Done">Viewing Done</SelectItem>
                          <SelectItem value="Negotiation">Negotiation</SelectItem>
                          <SelectItem value="Offer Made">Offer Made</SelectItem>
                          <SelectItem value="Closed Won">Closed Won</SelectItem>
                          <SelectItem value="Closed Lost">Closed Lost</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="expected_close_date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expected Close Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="deal_value"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Deal Value (NGN)</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" placeholder="e.g. 95000000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="commission_percent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Commission (%)</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" max="100" step="0.5" placeholder="e.g. 5" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="assigned_agent_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assigned Agent</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select agent" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {mockAgents.map((a) => (
                          <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Notes */}
          <Card className="border-border">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Notes</CardTitle>
              <CardDescription>Deal-specific notes and updates</CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        placeholder="e.g. Client wants to close before end of month. Seller is flexible on price."
                        className="min-h-[100px] resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" asChild>
              <Link href="/deals">Cancel</Link>
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
              ) : (
                "Create Deal"
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}

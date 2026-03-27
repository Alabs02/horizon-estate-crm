"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Users,
  Building2,
  Handshake,
  TrendingUp,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

// ---- Mock Data ----
const kpis = [
  {
    label: "Total Contacts",
    value: "148",
    change: "+12 this month",
    trend: "up",
    icon: Users,
    href: "/contacts",
  },
  {
    label: "Active Listings",
    value: "83",
    change: "+5 this week",
    trend: "up",
    icon: Building2,
    href: "/properties",
  },
  {
    label: "Open Deals",
    value: "34",
    change: "3 closing soon",
    trend: "neutral",
    icon: Handshake,
    href: "/deals",
  },
  {
    label: "Pipeline Value",
    value: "NGN 2.4B",
    change: "+18% vs last month",
    trend: "up",
    icon: TrendingUp,
    href: "/deals",
  },
]

const dealStages = [
  { stage: "Inquiry", count: 8, color: "bg-slate-400" },
  { stage: "Viewing Scheduled", count: 6, color: "bg-blue-400" },
  { stage: "Viewing Done", count: 5, color: "bg-indigo-400" },
  { stage: "Negotiation", count: 7, color: "bg-amber-400" },
  { stage: "Offer Made", count: 5, color: "bg-orange-400" },
  { stage: "Closed Won", count: 3, color: "bg-green-500" },
]

const recentActivity = [
  {
    id: "1",
    type: "deal",
    title: "New deal opened",
    description: "Maitama 4-Bed Duplex - Emeka Obi",
    time: "10 min ago",
    status: "new",
  },
  {
    id: "2",
    type: "contact",
    title: "Contact added",
    description: "Fatima Bello (Buyer) via Website",
    time: "42 min ago",
    status: "info",
  },
  {
    id: "3",
    type: "deal",
    title: "Deal stage updated",
    description: "Wuse II Commercial Space moved to Offer Made",
    time: "2 hrs ago",
    status: "progress",
  },
  {
    id: "4",
    type: "property",
    title: "Property status changed",
    description: "Garki 3-Bed Apartment marked as Under Offer",
    time: "3 hrs ago",
    status: "warning",
  },
  {
    id: "5",
    type: "deal",
    title: "Deal closed",
    description: "Asokoro Land (Sale) - Closed Won",
    time: "Yesterday",
    status: "success",
  },
  {
    id: "6",
    type: "contact",
    title: "Contact updated",
    description: "Chukwudi Eze contact type changed to Landlord",
    time: "Yesterday",
    status: "info",
  },
]

const revenueData = [
  { month: "Oct", value: 180 },
  { month: "Nov", value: 220 },
  { month: "Dec", value: 195 },
  { month: "Jan", value: 310 },
  { month: "Feb", value: 275 },
  { month: "Mar", value: 390 },
]

const topAgents = [
  { name: "Amaka Okonkwo", deals: 9, value: "NGN 680M", avatar: "AO" },
  { name: "Bello Musa", deals: 7, value: "NGN 520M", avatar: "BM" },
  { name: "Chisom Eze", deals: 6, value: "NGN 410M", avatar: "CE" },
  { name: "Danladi Yusuf", deals: 5, value: "NGN 390M", avatar: "DY" },
]

const activityStatusIcon = (status: string) => {
  switch (status) {
    case "success": return <CheckCircle2 className="w-4 h-4 text-green-500" />
    case "warning": return <AlertCircle className="w-4 h-4 text-amber-500" />
    case "progress": return <TrendingUp className="w-4 h-4 text-blue-500" />
    default: return <Clock className="w-4 h-4 text-muted-foreground" />
  }
}

export default function DashboardPage() {
  const totalDeals = dealStages.reduce((s, d) => s + d.count, 0)

  return (
    <div className="p-6 md:p-8 space-y-8">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Welcome back. Here is what is happening at Horizon today.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild size="sm">
            <Link href="/contacts/new">
              <Plus className="w-4 h-4 mr-1" />
              Add Contact
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/deals/new">
              <Plus className="w-4 h-4 mr-1" />
              New Deal
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <Link key={kpi.label} href={kpi.href}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer border-border">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-[var(--brand-dim)]">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="mt-4">
                    <p className="text-2xl font-bold text-foreground">{kpi.value}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">{kpi.label}</p>
                  </div>
                  <p className="text-xs text-primary mt-3 font-medium">{kpi.change}</p>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Middle row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <Card className="lg:col-span-2 border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Pipeline Value Trend</CardTitle>
            <CardDescription>Monthly deal value in NGN (millions)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenueData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  formatter={(v: number) => [`NGN ${v}M`, "Value"]}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fill="url(#colorValue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Deal pipeline */}
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Deal Pipeline</CardTitle>
            <CardDescription>{totalDeals} active deals across all stages</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {dealStages.map((d) => (
              <div key={d.stage}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground">{d.stage}</span>
                  <span className="text-xs font-semibold text-foreground">{d.count}</span>
                </div>
                <Progress value={(d.count / totalDeals) * 100} className="h-1.5" />
              </div>
            ))}
            <Separator className="my-2" />
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link href="/deals">View all deals</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent activity */}
        <Card className="lg:col-span-2 border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
            <CardDescription>Latest updates across the CRM</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {recentActivity.map((item) => (
              <div key={item.id} className="flex items-start gap-3 py-3">
                <div className="mt-0.5">{activityStatusIcon(item.status)}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{item.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{item.description}</p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{item.time}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top agents */}
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Top Agents</CardTitle>
            <CardDescription>By deal value this month</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {topAgents.map((agent, i) => (
              <div key={agent.name} className="flex items-center gap-3">
                <span className="text-xs font-bold text-muted-foreground w-4">{i + 1}</span>
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--brand-dim)] text-primary text-xs font-bold flex-shrink-0">
                  {agent.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{agent.name}</p>
                  <p className="text-xs text-muted-foreground">{agent.deals} deals</p>
                </div>
                <span className="text-xs font-semibold text-foreground whitespace-nowrap">{agent.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

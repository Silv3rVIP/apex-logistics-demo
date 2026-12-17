"use client";

import { Card, CardHeader, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MetricCard } from "./MetricCard";
import { DollarSign, TrendingUp, ShoppingBag, ShieldAlert, Percent, Receipt } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { useTheme } from "@/lib/theme-context";
import { formatKM } from "@/lib/utils";

export function FinanceSection({ data }) {
  const { isDark } = useTheme();

  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <MetricCard
          title="Ukupni Prihod (Prodaja)"
          value={formatKM(data.totalRevenueKM, 0)}
          target={formatKM(data.revenueTargetKM, 0)}
          growthPct={data.revenueGrowthPct}
          icon={<DollarSign className="w-5 h-5" />}
          accentColor="cyan"
        />

        <MetricCard
          title="Nabavna Vrijednost (COGS)"
          value={formatKM(data.cogsKM, 0)}
          secondaryValue={`Ulaz: ${formatKM(data.calculationBreakdown?.ulazKM || 0, 0)}`}
          target="Planirani Ulaz"
          growthPct={-1.2}
          invertTrend={true}
          icon={<Receipt className="w-5 h-5" />}
          accentColor="blue"
        />

        <MetricCard
          title="Bruto Marža (KM)"
          value={formatKM(data.grossMarginKM, 0)}
          secondaryValue={`Procenat marže: ${data.grossMarginPct}%`}
          target="Marža > 22.5%"
          growthPct={data.marginVariancePct}
          icon={<Percent className="w-5 h-5" />}
          accentColor="emerald"
        />

        <MetricCard
          title="Otpis & Povrati"
          value={formatKM((data.calculationBreakdown?.otpisKM || 0) + (data.calculationBreakdown?.povratKM || 0), 0)}
          secondaryValue={`Otpis: ${data.calculationBreakdown?.otpisPct}% | Povrat: ${data.calculationBreakdown?.povratPct}%`}
          target="Gubitak < 3.5%"
          growthPct={-0.4}
          invertTrend={true}
          icon={<ShieldAlert className="w-5 h-5" />}
          accentColor="purple"
        />
      </div>

      {/* Monthly Trend Area Chart */}
      {data.monthlyTrends && data.monthlyTrends.length > 0 && (
        <Card className="border border-[var(--border-subtle)] bg-[var(--surface-card)] rounded-2xl shadow-sm">
          <CardHeader className="p-5 pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Mjesečni Trend Prodaje vs Prognoza
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Realizacija u odnosu na operativni plan po mjesecima (2026)
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Badge size="sm" color="primary" variant="flat" className="font-semibold">
                Realizovano
              </Badge>
              <Badge size="sm" color="secondary" variant="flat" className="font-semibold">
                Prognoza
              </Badge>
            </div>
          </CardHeader>

          <CardBody className="p-5">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.monthlyTrends} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#1e2230" : "#e2e8f0"} />
                  <XAxis dataKey="month" stroke={isDark ? "#64748b" : "#94a3b8"} fontSize={12} />
                  <YAxis
                    stroke={isDark ? "#64748b" : "#94a3b8"}
                    fontSize={12}
                    tickFormatter={(val) => `${(val / 1000000).toFixed(1)}M`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      borderColor: isDark ? "#1e293b" : "#e2e8f0",
                      borderRadius: "12px",
                      color: isDark ? "#ffffff" : "#000000",
                    }}
                    formatter={(val) => [formatKM(Number(val), 0), ""]}
                  />
                  <Area type="monotone" dataKey="actualRevenue" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" name="Realizacija" />
                  <Area type="monotone" dataKey="forecastRevenue" stroke="#6366f1" strokeWidth={2} strokeDasharray="4 4" fillOpacity={1} fill="url(#colorForecast)" name="Prognoza" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

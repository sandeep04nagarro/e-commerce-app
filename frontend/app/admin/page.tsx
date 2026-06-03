"use client";
import { useEffect, useState } from "react";
import { DollarSign, ShoppingBag, Package, Users, LoaderCircle } from "lucide-react";
import { StatsCard } from "@/components/admin/StatsCard";
import { apiGetDashboardStats } from "@/lib/api";
import type { DashboardStats } from "@/lib/types";
import { useToastStore } from "@/lib/store/useToastStore";

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const addToast = useToastStore((s) => s.addToast);

  useEffect(() => {
    apiGetDashboardStats()
      .then(setStats)
      .catch(() => addToast("Failed to load dashboard stats", "error"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoaderCircle className="animate-spin h-8 w-8 text-muted-foreground" />
      </div>
    );
  }

  if (!stats) {
    return <div className="p-8 text-center text-muted-foreground">Failed to load dashboard data.</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Revenue" value={`$${stats.total_revenue.toLocaleString()}`} icon={<DollarSign className="h-5 w-5" />} />
        <StatsCard title="Orders" value={stats.total_orders} icon={<ShoppingBag className="h-5 w-5" />} />
        <StatsCard title="Products" value={stats.total_products} icon={<Package className="h-5 w-5" />} />
        <StatsCard title="Users" value={stats.total_users} icon={<Users className="h-5 w-5" />} />
      </div>

      {/* Revenue chart (SVG bars) */}
      <div className="rounded-xl border bg-card p-6 mb-8">
        <h2 className="font-semibold mb-4">Revenue (Last 7 Days)</h2>
        <div className="flex items-end gap-2 h-40">
          {stats.revenue_last_7_days.map((day, i) => {
            const maxRevenue = Math.max(...stats.revenue_last_7_days.map(d => d.revenue));
            const height = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 0;
            const barColor = [
              "bg-blue-500", "bg-cyan-500", "bg-teal-500",
              "bg-green-500", "bg-yellow-500", "bg-orange-500", "bg-red-500",
            ][i % 7];
            return (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                <div className="relative w-full flex-1 flex items-end">
                  <div
                    className={`w-full ${barColor} rounded-t-md transition-all hover:opacity-80`}
                    style={{ height: `${Math.max(height, 5)}%` }}
                  >
                    <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] text-muted-foreground font-medium">
                      {day.revenue > 0 ? `$${day.revenue}` : ""}
                    </span>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(day.date + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" })}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent orders */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="font-semibold mb-4">Recent Orders</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted-foreground border-b">
              <th className="pb-3 font-medium">Order</th>
              <th className="pb-3 font-medium">Total</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {stats.recent_orders.map((order) => (
              <tr key={order.id} className="border-b last:border-0">
                <td className="py-3">{order.id}</td>
                <td className="py-3">${order.total.toFixed(2)}</td>
                <td className="py-3">
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                    order.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                    order.status === "processing" ? "bg-blue-100 text-blue-800" :
                    order.status === "shipped" ? "bg-purple-100 text-purple-800" :
                    "bg-green-100 text-green-800"
                  }`}>
                    {order.status}
                  </span>
                </td>
                <td className="py-3">{new Date(order.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
import { apiGetAdminOrders, apiUpdateOrderStatus } from "@/lib/api";
import type { Order } from "@/lib/types";
import { useToastStore } from "@/lib/store/useToastStore";

const statuses = ["pending", "processing", "shipped", "delivered"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const limit = 20;
  const addToast = useToastStore((s) => s.addToast);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiGetAdminOrders({ status: filter || undefined, search: search || undefined, page, limit });
      setOrders(data.orders || []);
      setTotal(data.total || 0);
    } catch {
      addToast("Failed to load orders", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filter, search, page]);

  const updateStatus = async (orderId: string, status: string) => {
    try {
      await apiUpdateOrderStatus(orderId, status);
      addToast(`Order ${orderId.slice(0, 8)}... updated to ${status}`, "success");
      load();
    } catch {
      addToast("Failed to update order status", "error");
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Orders</h1>
      <div className="flex gap-4 mb-6">
        <select className="border rounded-md px-3 py-2 text-sm" value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input
          className="border rounded-md px-3 py-2 text-sm flex-1 max-w-xs"
          placeholder="Search by order ID..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>
      <div className="rounded-xl border bg-card">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <LoaderCircle className="animate-spin h-8 w-8 text-muted-foreground" />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b">
                <th className="p-4 font-medium">Order ID</th>
                <th className="p-4 font-medium">Total</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b last:border-0 hover:bg-muted/50">
                  <td className="p-4 font-mono text-xs">{order.id}</td>
                  <td className="p-4">${order.total.toFixed(2)}</td>
                  <td className="p-4"><OrderStatusBadge status={order.status} /></td>
                  <td className="p-4">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="p-4">
                    <select
                      className="border rounded px-2 py-1 text-xs"
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                    >
                      {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {!loading && totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <button
            className="px-3 py-1 border rounded text-sm disabled:opacity-50"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span className="px-3 py-1 text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <button
            className="px-3 py-1 border rounded text-sm disabled:opacity-50"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

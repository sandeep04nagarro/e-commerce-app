"use client";
import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { apiGetAdminUsers, apiUpdateUserStatus } from "@/lib/api";
import type { AdminUser } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToastStore } from "@/lib/store/useToastStore";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmTarget, setConfirmTarget] = useState<AdminUser | null>(null);
  const addToast = useToastStore((s) => s.addToast);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiGetAdminUsers();
      setUsers(data.users || []);
    } catch {
      addToast("Failed to load users", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const toggleStatus = async (user: AdminUser) => {
    try {
      await apiUpdateUserStatus(user.id, !user.active);
      addToast(
        `${user.name} ${user.active ? "suspended" : "reactivated"} successfully`,
        "success"
      );
      load();
    } catch {
      addToast("Failed to update user status", "error");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Users</h1>
      <div className="rounded-xl border bg-card">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <LoaderCircle className="animate-spin h-8 w-8 text-muted-foreground" />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b">
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Email</th>
                <th className="p-4 font-medium">Role</th>
                <th className="p-4 font-medium">Orders</th>
                <th className="p-4 font-medium">Joined</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b last:border-0 hover:bg-muted/50">
                  <td className="p-4 font-medium">{user.name}</td>
                  <td className="p-4 text-muted-foreground">{user.email}</td>
                  <td className="p-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      user.role === "admin" ? "bg-purple-100 text-purple-800" : "bg-gray-100 text-gray-800"
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4">{user.orders_count}</td>
                  <td className="p-4">{new Date(user.created_at).toLocaleDateString()}</td>
                  <td className="p-4">
                    <span className={`text-xs font-medium ${user.active ? "text-green-600" : "text-red-600"}`}>
                      {user.active ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="p-4">
                    <Button
                      variant={user.active ? "destructive" : "outline"}
                      size="sm"
                      onClick={() => setConfirmTarget(user)}
                      disabled={user.role === "admin"}
                    >
                      {user.active ? "Suspend" : "Reactivate"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <ConfirmDialog
        open={!!confirmTarget}
        onOpenChange={() => setConfirmTarget(null)}
        title={confirmTarget?.active ? "Suspend User" : "Reactivate User"}
        description={
          confirmTarget?.active
            ? `Are you sure you want to suspend ${confirmTarget?.name}? They will not be able to log in.`
            : `Are you sure you want to reactivate ${confirmTarget?.name}?`
        }
        confirmLabel={confirmTarget?.active ? "Suspend" : "Reactivate"}
        variant={confirmTarget?.active ? "destructive" : "default"}
        onConfirm={() => {
          if (confirmTarget) toggleStatus(confirmTarget);
          setConfirmTarget(null);
        }}
      />
    </div>
  );
}

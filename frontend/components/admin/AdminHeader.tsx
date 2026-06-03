"use client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export function AdminHeader() {
  const { user } = useAuth();
  return (
    <header className="h-14 border-b bg-card px-6 flex items-center justify-between">
      <Link href="/" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-2">
        <ArrowLeft className="h-4 w-4" /> Back to Store
      </Link>
      <span className="text-sm text-muted-foreground">{user?.email}</span>
    </header>
  );
}

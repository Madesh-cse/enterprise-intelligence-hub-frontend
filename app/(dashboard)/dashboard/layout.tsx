"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/dashboard/Sidebar";
import Topbar from "@/components/dashboard/Topbar";


export default function DashboardLayout({children,}: {children: React.ReactNode;}) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);
  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <p className="text-sm text-slate-400">
          Verifying authentication...
        </p>
      </div>
    );
  }

  return(
    <div className="min-h-screen bg-zinc-50">
      <Sidebar />
      <div className="ml-62 min-h-screen">
        <Topbar />
        <main className="p-7">
          {children}
        </main>
      </div>
    </div>
  );
} 
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, ReactElement, useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSocket } from "@/hooks/useSocket";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [userRole, setUserRole] = useState("UNKNOWN");
  const [userEmail, setUserEmail] = useState("Loading...");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load RBAC info from localStorage
  useEffect(() => {
    const role = localStorage.getItem("userRole") || "UNKNOWN";
    const email = localStorage.getItem("userEmail") || "user@enterprise.com";
    setUserRole(role);
    setUserEmail(email);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await fetch("http://localhost:5000/api/notifications");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = (newNotif: any) => {
      queryClient.setQueryData(["notifications"], (old: any) => {
        return [newNotif, ...(old || [])];
      });
    };

    socket.on("NEW_NOTIFICATION", handleNewNotification);

    return () => {
      socket.off("NEW_NOTIFICATION", handleNewNotification);
    };
  }, [socket, queryClient]);

  const markAsReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await fetch(`http://localhost:5000/api/notifications/${id}/read`, {
        method: "PATCH"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  });

  const unreadCount = notifications.filter((n: any) => !n.isRead).length;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userEmail");
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    queryClient.clear();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-slate-950 flex text-slate-200">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-white/10 flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-white/10">
          <span className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-indigo-200 text-transparent bg-clip-text">
            VendorBridge
          </span>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          <NavItem href="/dashboard" label="Dashboard" icon="home" active={pathname === "/dashboard"} />
          
          {userRole === "ADMIN" && (
            <NavItem href="/dashboard/vendors" label="Vendor Management" icon="users" active={pathname.startsWith("/dashboard/vendors")} />
          )}
          
          {userRole === "OFFICER" && (
            <NavItem href="/dashboard/rfqs" label="RFQ Creation" icon="document-text" active={pathname.startsWith("/dashboard/rfqs")} />
          )}
          
          {(userRole === "VENDOR" || userRole === "OFFICER") && (
            <NavItem href="/dashboard/quotations" label="Quotations" icon="cash" active={pathname.startsWith("/dashboard/quotations")} />
          )}
          
          {userRole === "MANAGER" && (
            <NavItem href="/dashboard/approvals" label="Approvals" icon="check-circle" active={pathname.startsWith("/dashboard/approvals")} />
          )}
          
          {(userRole === "VENDOR" || userRole === "OFFICER") && (
            <NavItem href="/dashboard/orders" label="Purchase Orders" icon="shopping-cart" active={pathname.startsWith("/dashboard/orders")} />
          )}
          
          {userRole === "ADMIN" && (
            <NavItem href="/dashboard/reports" label="Analytics" icon="chart-bar" active={pathname.startsWith("/dashboard/reports")} />
          )}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-sm font-medium uppercase">
              {userEmail.substring(0, 2)}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-white">{userRole} User</span>
              <span className="text-xs text-slate-400 truncate w-32">{userEmail}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-slate-900/50 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-8 sticky top-0 z-20">
          <div className="flex items-center text-sm text-slate-400">
            <span className="bg-indigo-500/10 text-indigo-400 px-2 py-1 rounded-md text-xs font-semibold uppercase tracking-wider mr-3">
              {userRole} Role
            </span>
            Overview
          </div>

          <div className="flex items-center gap-4">
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="relative p-2 text-slate-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 border-2 border-slate-900 rounded-full"></span>
                )}
              </button>

              {/* Dropdown */}
              {isNotificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-slate-800/50">
                    <h3 className="text-sm font-semibold text-white">Notifications</h3>
                    <button 
                      onClick={() => markAsReadMutation.mutate("all")}
                      className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                    >
                      Mark all as read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto custom-scrollbar">
                    {notifications.length > 0 ? (
                      notifications.map((n: any) => (
                        <div 
                          key={n.id} 
                          onClick={() => {
                            if (!n.isRead) markAsReadMutation.mutate(n.id);
                          }}
                          className={`px-4 py-3 border-b border-white/5 cursor-pointer transition-colors ${n.isRead ? 'opacity-60 hover:bg-white/5' : 'bg-indigo-500/5 hover:bg-indigo-500/10'}`}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <span className="text-sm font-medium text-slate-200">{n.title}</span>
                            {!n.isRead && <span className="w-2 h-2 rounded-full bg-indigo-500 mt-1"></span>}
                          </div>
                          <p className="text-xs text-slate-400 line-clamp-2">{n.message}</p>
                          <span className="text-[10px] text-slate-500 mt-2 block">
                            {new Date(n.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-center text-sm text-slate-500">
                        No notifications yet.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <button 
              onClick={handleLogout}
              className="text-sm font-medium text-slate-300 hover:text-white border border-white/10 px-3 py-1.5 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <div className="flex-1 overflow-y-auto p-8 relative">
          <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none" />
          {children}
        </div>
      </main>
    </div>
  );
}

function NavItem({ href, label, icon, active = false }: { href: string; label: string; icon: string; active?: boolean }) {
  // SVG paths for icons
  const icons: Record<string, ReactElement> = {
    home: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />,
    users: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />,
    "document-text": <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />,
    cash: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />,
    "check-circle": <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />,
    "shopping-cart": <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />,
    "chart-bar": <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  };

  return (
    <Link 
      href={href}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
        active 
          ? 'bg-indigo-500/10 text-indigo-300 font-medium' 
          : 'text-slate-400 hover:text-white hover:bg-white/5'
      }`}
    >
      <svg className={`w-5 h-5 ${active ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        {icons[icon]}
      </svg>
      {label}
    </Link>
  );
}

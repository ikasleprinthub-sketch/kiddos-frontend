"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Tag, Package, ShoppingCart, Users,
  Image, Settings, LogOut, ChevronLeft, Upload, X,
  BookOpen, Store, MessageSquare, Download, Archive,
} from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminMobile } from "@/context/AdminMobileContext";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/categories", label: "Categories", icon: Tag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/export", label: "Bulk Download", icon: Archive },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/customers", label: "Customers", icon: Users },
  // { href: "/admin/coupons", label: "Coupons", icon: Ticket },
  { href: "/admin/banners", label: "Banners", icon: Image },
  { href: "/admin/chutney-book", label: "Chutney Book", icon: BookOpen },
  { href: "/admin/franchise-inquiries", label: "Franchise Leads", icon: Store },
  { href: "/admin/franchise-downloads", label: "Franchise Downloads", icon: Download },
  { href: "/admin/contact-inquiries", label: "Contact Messages", icon: MessageSquare },
  // { href: "/admin/reports", label: "Reports", icon: BarChart2 },
  // { href: "/admin/import", label: "Import", icon: Upload },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const { isOpen, close } = useAdminMobile();

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token");
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch { /* ignore network errors */ } finally {
      localStorage.removeItem("token");
      router.replace("/admin/login");
    }
  };

  return (
    <>
      {/* ── Desktop sidebar (md+) — unchanged design ── */}
      <aside
        className={`hidden md:flex flex-col h-screen bg-emerald-900 text-white transition-all duration-300 ${
          collapsed ? "w-16" : "w-64"
        } shrink-0`}
      >
        <div className={`flex items-center px-4 py-4 border-b border-emerald-700 ${collapsed ? "justify-center" : "gap-2"}`}>
          {!collapsed && (
            <div className="bg-white p-1 rounded-md shadow-sm flex items-center justify-center shrink-0">
              <div className="relative h-16 w-44">
                <img src="/orglogo.webp" alt="Kiddos Admin" className="h-full w-full object-contain" />
              </div>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 rounded hover:bg-emerald-700 transition-colors shrink-0"
            aria-label="Toggle sidebar"
          >
            <ChevronLeft
              size={18}
              className={`transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        <nav className="flex-1 py-4 overflow-y-auto">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                title={label}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
                  active
                    ? "bg-emerald-700 text-white"
                    : "text-emerald-100 hover:bg-emerald-800"
                }`}
              >
                <Icon size={18} className="shrink-0" />
                {!collapsed && <span>{label}</span>}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          title="Logout"
          className="flex items-center gap-3 px-4 py-4 text-sm text-emerald-200 hover:bg-emerald-800 border-t border-emerald-700 transition-colors"
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </aside>

      {/* ── Mobile drawer (hidden on md+) ── */}
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 md:hidden ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={close}
        aria-hidden="true"
      />

      {/* Slide-in drawer */}
      <aside
        className={`fixed left-0 top-0 z-50 h-full w-72 flex flex-col bg-emerald-900 text-white transition-transform duration-300 md:hidden ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-4 py-4 border-b border-emerald-700">
          <div className="bg-white p-1 rounded-md shadow-sm flex items-center justify-center">
            <div className="relative h-16 w-48">
              <img src="/orglogo.webp" alt="Kiddos Admin" className="h-full w-full object-contain" />
            </div>
          </div>
          <button
            onClick={close}
            className="p-1 rounded hover:bg-emerald-700 transition-colors"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 py-4 overflow-y-auto">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={close}
                className={`flex items-center gap-3 px-4 py-3.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-emerald-700 text-white"
                    : "text-emerald-100 hover:bg-emerald-800"
                }`}
              >
                <Icon size={18} className="shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-4 text-sm text-emerald-200 hover:bg-emerald-800 border-t border-emerald-700 transition-colors"
        >
          <LogOut size={18} className="shrink-0" />
          <span>Logout</span>
        </button>
      </aside>
    </>
  );
}

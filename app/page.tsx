"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  formatCurrency,
  sidebarItems,
  settingsTabs,
  type MenuKey,
  type Role,
  type TransactionStatus,
} from "@/lib/inventory-data";

type NoticeTone = "success" | "warning" | "info";

type Notice = {
  text: string;
  tone: NoticeTone;
};

const pageMeta: Record<MenuKey, { title: string; subtitle: string }> = {
  dashboard: { title: "Dashboard", subtitle: "Ringkasan aktivitas toko hari ini" },
  "barang-masuk": { title: "Barang Masuk", subtitle: "Manajemen penerimaan stok barang" },
  "barang-keluar": { title: "Barang Keluar", subtitle: "Manajemen pengeluaran & penjualan barang" },
  stok: { title: "Stok Barang", subtitle: "Pantau ketersediaan & nilai stok" },
  laporan: { title: "Laporan", subtitle: "Rekap transaksi & laba rugi" },
  pengaturan: { title: "Pengaturan", subtitle: "Kelola akun, toko, pengguna, & referensi data" },
};

const todayLabel = "Jumat, 17 Juli 2026";
const pageSizes: Record<Exclude<MenuKey, "dashboard" | "pengaturan">, number> = {
  "barang-masuk": 6,
  "barang-keluar": 6,
  stok: 7,
  laporan: 8,
};

function currency(value: number) {
  return formatCurrency(value);
}

function icon(name: string) {
  switch (name) {
    case "grid": return "▦";
    case "down": return "↓";
    case "up": return "↑";
    case "boxes": return "▣";
    case "clock": return "◔";
    case "chart": return "↗";
    case "gear": return "⚙";
    case "user": return "◉";
    case "store": return "⌂";
    case "shield": return "◈";
    case "tag": return "◊";
    case "truck": return "⇄";
    case "printer": return "⎙";
    case "download": return "⇩";
    default: return "•";
  }
}

function toneClass(tone: string) {
  switch (tone) {
    case "emerald": return "bg-emerald-500/12 text-emerald-400";
    case "orange": return "bg-orange-500/12 text-orange-400";
    case "cyan": return "bg-cyan-500/12 text-cyan-400";
    case "amber": return "bg-amber-500/12 text-amber-400";
    case "rose": return "bg-rose-500/12 text-rose-400";
    default: return "bg-zinc-500/10 text-zinc-300";
  }
}

function statusClass(status: string) {
  switch (status.toLowerCase()) {
    case "diterima":
    case "selesai":
      return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    case "pending":
      return "bg-amber-500/15 text-amber-400 border-amber-500/30";
    case "diproses":
      return "bg-sky-500/15 text-sky-400 border-sky-500/30";
    case "ditolak":
    case "dibatalkan":
      return "bg-rose-500/15 text-rose-400 border-rose-500/30";
    default:
      return "bg-zinc-500/15 text-zinc-300 border-zinc-500/30";
  }
}

function IconBadge({ tone, glyph }: { tone: string; glyph: string }) {
  return <div className={`flex h-8 w-8 items-center justify-center text-[15px] ${toneClass(tone)}`}>{glyph}</div>;
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`border border-white/8 bg-[#181511] ${className}`}>{children}</section>;
}

function StatCard({ label, value, caption, tone, glyph }: { label: string; value: string; caption?: string; tone: string; glyph: string }) {
  return (
    <div className="border border-white/8 bg-white/[0.035] px-5 py-4">
      <div className="flex items-start gap-3">
        <IconBadge tone={tone} glyph={glyph} />
        <div>
          <p className="text-[13px] uppercase tracking-[0.16em] text-stone-400">{label}</p>
          <p className="mt-2 text-[21px] font-semibold text-stone-100">{value}</p>
          {caption ? <p className="mt-1 text-[13px] text-stone-500">{caption}</p> : null}
        </div>
      </div>
    </div>
  );
}

function ActionCard({ title, description, glyph, onClick }: { title: string; description: string; glyph: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex items-start gap-3 border border-white/8 bg-white/[0.035] px-4 py-4 text-left transition hover:border-[#d5642a]/40 hover:bg-white/[0.05] w-full">
      <div className="flex h-8 w-8 items-center justify-center bg-[#2a1d15] text-[#e56f33] shrink-0">{glyph}</div>
      <div>
        <div className="text-[14px] font-semibold text-stone-100">{title}</div>
        <div className="mt-1 text-[12px] text-stone-500">{description}</div>
      </div>
    </button>
  );
}

function Field({ label, value, readOnly = true, onChange, type = "text" }: { label: string; value: string; readOnly?: boolean; onChange?: (value: string) => void; type?: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[13px] font-semibold uppercase tracking-[0.16em] text-stone-500">{label}</span>
      <input
        type={type}
        value={value}
        readOnly={readOnly}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        className="h-11 w-full border border-white/8 bg-white/[0.035] px-4 text-[15px] text-stone-100 outline-none focus:border-[#d5642a]/50 transition"
      />
    </label>
  );
}

function Pagination({ total, page, pageSize, onChange, label }: { total: number; page: number; pageSize: number; onChange: (page: number) => void; label: string }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="flex items-center justify-between px-5 py-4 text-[14px] text-stone-400">
      <div>{label}</div>
      <div className="flex items-center gap-1">
        <button type="button" onClick={() => onChange(Math.max(1, page - 1))} className="flex h-9 w-9 items-center justify-center border border-white/8 bg-white/[0.03] text-stone-500 disabled:opacity-50" disabled={page === 1}>
          ‹
        </button>
        {Array.from({ length: totalPages }, (_, index) => index + 1).map((value) => (
          <button key={value} type="button" onClick={() => onChange(value)} className={`h-9 min-w-9 border px-3 text-[14px] ${page === value ? "border-[#d5642a] bg-[#d5642a] text-white" : "border-white/8 bg-white/[0.03] text-stone-300"}`}>
            {value}
          </button>
        ))}
        <button type="button" onClick={() => onChange(Math.min(totalPages, page + 1))} className="flex h-9 w-9 items-center justify-center border border-white/8 bg-white/[0.03] text-stone-500 disabled:opacity-50" disabled={page === totalPages}>
          ›
        </button>
      </div>
    </div>
  );
}

function NoticeBar({ notice }: { notice: Notice }) {
  const palette = {
    success: "border-emerald-500/35 bg-emerald-500/15 text-emerald-200",
    warning: "border-amber-500/35 bg-amber-500/15 text-amber-100",
    info: "border-sky-500/35 bg-sky-500/15 text-sky-100",
  }[notice.tone];

  return <div className={`fixed right-4 top-4 z-[60] border px-4 py-3 text-[14px] shadow-2xl ${palette}`}>{notice.text}</div>;
}

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeMenu, setActiveMenu] = useState<MenuKey>("dashboard");
  const [email, setEmail] = useState("maita@sepatu.id");
  const [password, setPassword] = useState("maita123");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  // Accounts loaded dynamically
  const [accounts, setAccounts] = useState<any[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Dashboard Data
  const [dashboardStats, setDashboardStats] = useState<any[]>([]);
  const [dashboardInbound, setDashboardInbound] = useState<any[]>([]);
  const [dashboardOutbound, setDashboardOutbound] = useState<any[]>([]);
  const [criticalStock, setCriticalStock] = useState<any>(null);

  // Inbound Data
  const [searchInbound, setSearchInbound] = useState("");
  const [inboundPage, setInboundPage] = useState(1);
  const [inboundTransactions, setInboundTransactions] = useState<any[]>([]);
  const [inboundStats, setInboundStats] = useState<any>({ diterimaCount: 0, pendingCount: 0, nominalTotal: 0, quantityTotal: 0 });
  const [inboundOptions, setInboundOptions] = useState<any>({ barang: [], supplier: [] });
  const [showInboundModal, setShowInboundModal] = useState(false);

  // Inbound Form fields
  const [inboundForm, setInboundForm] = useState({ id_barang: "", id_supplier: "", jumlah: "", harga_satuan: "", status: "pending", keterangan: "", tanggal_masuk: "" });

  // Outbound Data
  const [searchOutbound, setSearchOutbound] = useState("");
  const [outboundPage, setOutboundPage] = useState(1);
  const [outboundTransactions, setOutboundTransactions] = useState<any[]>([]);
  const [outboundStats, setOutboundStats] = useState<any>({ selesaiCount: 0, prosesCount: 0, nominalTotal: 0, quantityTotal: 0 });
  const [outboundOptions, setOutboundOptions] = useState<any>({ barang: [] });
  const [showOutboundModal, setShowOutboundModal] = useState(false);

  // Outbound Form fields
  const [outboundForm, setOutboundForm] = useState({ id_barang: "", tujuan: "", jumlah: "", harga_jual: "", status: "diproses", keterangan: "", tanggal_keluar: "" });

  // Stock Data
  const [searchStock, setSearchStock] = useState("");
  const [stockPage, setStockPage] = useState(1);
  const [stockStats, setStockStats] = useState<any>({ stockNominalTotal: 0, stockTypesCount: 0, stockAmanCount: 0, stockKritisCount: 0 });
  const [stockItemsData, setStockItemsData] = useState<any[]>([]);
  const [showKritisOnly, setShowKritisOnly] = useState(false);

  // Report Data
  const [reportRangeStart, setReportRangeStart] = useState("2025-07-01");
  const [reportRangeEnd, setReportRangeEnd] = useState("2025-07-31");
  const [reportPage, setReportPage] = useState(1);
  const [selectedReportTab, setSelectedReportTab] = useState<"masuk" | "keluar" | "stok" | "rugi">("masuk");
  const [reportStats, setReportStats] = useState<any>({ nominalIn: 0, nominalOut: 0, hppTotal: 0, profit: 0 });
  const [reportRowsData, setReportRowsData] = useState<any[]>([]);
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Settings Data
  const [selectedSettingsTab, setSelectedSettingsTab] = useState("profil");
  const [settingsToko, setSettingsToko] = useState<any>({ id: 1, name: "", address: "", phone: "", email: "" });
  const [settingsUsers, setSettingsUsers] = useState<any[]>([]);
  const [settingsCategories, setSettingsCategories] = useState<any[]>([]);
  const [settingsSuppliers, setSettingsSuppliers] = useState<any[]>([]);

  // Settings Edit Forms
  const [profileForm, setProfileForm] = useState({ name: "", email: "", phone: "", password: "••••••••", oldPassword: "", newPassword: "" });
  const [tokoForm, setTokoForm] = useState({ name: "", address: "", phone: "", email: "" });
  
  // Settings Add Modals/States
  const [showUserModal, setShowUserModal] = useState(false);
  const [userForm, setUserForm] = useState({ id: "", name: "", email: "", password: "", role: "admin", phone: "" });
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoryForm, setCategoryForm] = useState({ id: "", name: "", description: "" });
  // Settings Add Modals/States
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [supplierForm, setSupplierForm] = useState({ id: "", name: "", contact: "", phone: "", address: "" });

  // Sidebar Profile Popover State
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Dropdown filter states
  const [inboundFilterSupplier, setInboundFilterSupplier] = useState("");
  const [inboundFilterCategory, setInboundFilterCategory] = useState("");
  const [outboundFilterCategory, setOutboundFilterCategory] = useState("");
  const [stockFilterCategory, setStockFilterCategory] = useState("");

  const categoriesList = ["Sneakers", "Formal", "Olahraga", "Sandal"];

  const notify = (text: string, tone: NoticeTone = "info") => setNotice({ text, tone });

  // Notifications timeout handler
  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 2600);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  // Load available users list for Login Page Demo accounts
  const loadUsersList = async () => {
    try {
      const response = await fetch("/api/users");
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (Array.isArray(data.users) && data.users.length > 0) {
        setAccounts(data.users);
        // Default login fields
        setEmail(data.users[0].email);
        setPassword(data.users[0].password);
      }
    } catch {
      notify("Gagal memuat pengguna dari database", "warning");
    } finally {
      setAccountsLoading(false);
    }
  };

  useEffect(() => {
    loadUsersList();

    const saved = window.localStorage.getItem("sepatu-demo-auth");
    if (saved) {
      const parsed = JSON.parse(saved);
      setIsAuthenticated(true);
      setEmail(parsed.email);
      // Wait a moment then fetch user info
      fetch("/api/users").then(res => res.json()).then(data => {
        const found = data.users?.find((u: any) => u.email === parsed.email);
        if (found) {
          setCurrentUser(found);
          setProfileForm({ name: found.name, email: found.email, phone: found.phone || "", password: "••••••••", oldPassword: "", newPassword: "" });
        }
      });
    }
  }, []);

  // Fetch Dashboard Data
  const loadDashboardData = async () => {
    try {
      const res = await fetch("/api/dashboard");
      if (!res.ok) throw new Error();
      const data = await res.json();
      setDashboardStats(data.stats || []);
      setDashboardInbound(data.latestInbound || []);
      setDashboardOutbound(data.latestOutbound || []);
      setCriticalStock(data.criticalStock || null);
    } catch {
      notify("Gagal memuat dashboard", "warning");
    }
  };

  // Fetch Inbound Data
  const loadInboundData = async () => {
    try {
      const res = await fetch(`/api/barang-masuk?search=${encodeURIComponent(searchInbound)}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setInboundTransactions(data.transactions || []);
      setInboundStats(data.stats || { diterimaCount: 0, pendingCount: 0, nominalTotal: 0, quantityTotal: 0 });
      setInboundOptions(data.options || { barang: [], supplier: [] });
    } catch {
      notify("Gagal memuat data barang masuk", "warning");
    }
  };

  // Fetch Outbound Data
  const loadOutboundData = async () => {
    try {
      const res = await fetch(`/api/barang-keluar?search=${encodeURIComponent(searchOutbound)}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setOutboundTransactions(data.transactions || []);
      setOutboundStats(data.stats || { selesaiCount: 0, prosesCount: 0, nominalTotal: 0, quantityTotal: 0 });
      setOutboundOptions(data.options || { barang: [] });
    } catch {
      notify("Gagal memuat data barang keluar", "warning");
    }
  };

  // Fetch Stock Data
  const loadStockData = async () => {
    try {
      const res = await fetch(`/api/stok?search=${encodeURIComponent(searchStock)}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setStockItemsData(data.stockItems || []);
      setStockStats(data.stats || { stockNominalTotal: 0, stockTypesCount: 0, stockAmanCount: 0, stockKritisCount: 0 });
    } catch {
      notify("Gagal memuat data stok", "warning");
    }
  };

  // Fetch Laporan Data
  const loadReportData = async () => {
    try {
      const res = await fetch(`/api/laporan?type=${selectedReportTab}&start=${reportRangeStart}&end=${reportRangeEnd}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setReportRowsData(data.rows || []);
      setReportStats(data.stats || { nominalIn: 0, nominalOut: 0, hppTotal: 0, profit: 0 });
    } catch {
      notify("Gagal memuat laporan", "warning");
    }
  };

  // Fetch Settings Data
  const loadSettingsData = async (tabKey: string) => {
    if (tabKey === "profil") return;
    try {
      const res = await fetch(`/api/settings?tab=${tabKey}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (tabKey === "toko") {
        setSettingsToko(data.toko);
        setTokoForm({ name: data.toko.name, address: data.toko.address || "", phone: data.toko.phone || "", email: data.toko.email || "" });
      } else if (tabKey === "pengguna") {
        setSettingsUsers(data.users || []);
      } else if (tabKey === "kategori") {
        setSettingsCategories(data.categories || []);
      } else if (tabKey === "supplier") {
        setSettingsSuppliers(data.suppliers || []);
      }
    } catch {
      notify(`Gagal memuat pengaturan ${tabKey}`, "warning");
    }
  };

  // Trigger loading depending on active menu
  useEffect(() => {
    if (!isAuthenticated) return;
    if (activeMenu === "dashboard") {
      loadDashboardData();
    } else if (activeMenu === "barang-masuk") {
      loadInboundData();
    } else if (activeMenu === "barang-keluar") {
      loadOutboundData();
    } else if (activeMenu === "stok") {
      loadStockData();
    } else if (activeMenu === "laporan") {
      loadReportData();
    } else if (activeMenu === "pengaturan") {
      loadSettingsData(selectedSettingsTab);
    }
  }, [activeMenu, isAuthenticated, searchInbound, searchOutbound, searchStock, selectedReportTab, reportRangeStart, reportRangeEnd, selectedSettingsTab]);

  // Handle Login Form Submission
  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok || !data.user) {
        notify(data.message ?? "Email atau password salah", "warning");
        return;
      }

      setIsAuthenticated(true);
      setCurrentUser(data.user);
      setProfileForm({ name: data.user.name, email: data.user.email, phone: data.user.phone || "", password: "••••••••", oldPassword: "", newPassword: "" });
      window.localStorage.setItem("sepatu-demo-auth", JSON.stringify({ email: data.user.email }));
      notify(`Masuk sebagai ${data.user.name}`, "success");
    } catch {
      notify("Login gagal karena server tidak merespons", "warning");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setActiveMenu("dashboard");
    setCurrentUser(null);
    window.localStorage.removeItem("sepatu-demo-auth");
    notify("Sesi ditutup", "info");
  };

  // Demo user helper click
  const useAccount = (account: any) => {
    setEmail(account.email);
    setPassword(account.password);
    notify(`Akun ${account.name} dipilih`, "success");
  };

  // Add Inbound Item
  const handleAddInbound = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/barang-masuk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...inboundForm,
          userEmail: currentUser?.email,
        }),
      });
      if (!res.ok) throw new Error();
      setShowInboundModal(false);
      setInboundForm({ id_barang: "", id_supplier: "", jumlah: "", harga_satuan: "", status: "pending", keterangan: "", tanggal_masuk: "" });
      loadInboundData();
      notify("Transaksi barang masuk berhasil ditambahkan", "success");
    } catch {
      notify("Gagal menambahkan transaksi", "warning");
    }
  };

  // Add Outbound Item
  const handleAddOutbound = async (e: FormEvent) => {
    e.preventDefault();
    try {
      // Check stock first if status is selesai
      if (outboundForm.status === "selesai") {
        const item = stockItemsData.find(i => i.id === outboundForm.id_barang);
        if (item && item.closing < Number(outboundForm.jumlah)) {
          notify(`Stok tidak mencukupi! Tersedia: ${item.closing} pcs`, "warning");
          return;
        }
      }

      const res = await fetch("/api/barang-keluar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...outboundForm,
          userEmail: currentUser?.email,
        }),
      });
      if (!res.ok) throw new Error();
      setShowOutboundModal(false);
      setOutboundForm({ id_barang: "", tujuan: "", jumlah: "", harga_jual: "", status: "diproses", keterangan: "", tanggal_keluar: "" });
      loadOutboundData();
      notify("Transaksi barang keluar berhasil dicatat", "success");
    } catch {
      notify("Gagal menyimpan transaksi", "warning");
    }
  };

  // Update Profile Settings
  const handleUpdateProfile = async () => {
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tab: "profil",
          data: {
            email: profileForm.email,
            name: profileForm.name,
            phone: profileForm.phone,
            password: profileForm.newPassword || profileForm.password,
          },
        }),
      });
      if (!res.ok) throw new Error();
      notify("Profil berhasil diperbarui", "success");
      // Update local state user name
      setCurrentUser((prev: any) => ({ ...prev, name: profileForm.name }));
    } catch {
      notify("Gagal menyimpan profil", "warning");
    }
  };

  // Update Toko Settings
  const handleUpdateToko = async () => {
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tab: "toko",
          data: tokoForm,
        }),
      });
      if (!res.ok) throw new Error();
      notify("Informasi Toko berhasil disimpan", "success");
      loadSettingsData("toko");
    } catch {
      notify("Gagal memperbarui Toko", "warning");
    }
  };

  // Manage Settings Users (Create, Delete)
  const handleManageUser = async (action: "create" | "delete", targetData?: any) => {
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tab: "pengguna",
          action,
          data: action === "create" ? userForm : targetData,
        }),
      });
      if (!res.ok) throw new Error();
      setShowUserModal(false);
      setUserForm({ id: "", name: "", email: "", password: "", role: "admin", phone: "" });
      loadSettingsData("pengguna");
      loadUsersList();
      notify(action === "create" ? "Pengguna baru ditambahkan" : "Pengguna berhasil dihapus", "success");
    } catch {
      notify("Gagal mengelola pengguna", "warning");
    }
  };

  // Manage Settings Categories (Create, Delete)
  const handleManageCategory = async (action: "create" | "delete", targetData?: any) => {
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tab: "kategori",
          action,
          data: action === "create" ? categoryForm : targetData,
        }),
      });
      if (!res.ok) throw new Error();
      setShowCategoryModal(false);
      setCategoryForm({ id: "", name: "", description: "" });
      loadSettingsData("kategori");
      notify(action === "create" ? "Kategori baru ditambahkan" : "Kategori berhasil dihapus", "success");
    } catch {
      notify("Gagal mengelola kategori", "warning");
    }
  };

  // Manage Settings Suppliers (Create, Delete)
  const handleManageSupplier = async (action: "create" | "delete", targetData?: any) => {
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tab: "supplier",
          action,
          data: action === "create" ? supplierForm : targetData,
        }),
      });
      if (!res.ok) throw new Error();
      setShowSupplierModal(false);
      setSupplierForm({ id: "", name: "", contact: "", phone: "", address: "" });
      loadSettingsData("supplier");
      notify(action === "create" ? "Supplier baru ditambahkan" : "Supplier berhasil dihapus", "success");
    } catch {
      notify("Gagal mengelola supplier", "warning");
    }
  };

  // CSV Export utility
  const exportCsv = (rows: Array<Record<string, string | number>>, fileName: string) => {
    if (!rows.length) {
      notify("Tidak ada data untuk diekspor", "warning");
      return;
    }
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(","),
      ...rows.map((row) => headers.map((header) => `"${String(row[header] ?? "").replace(/"/g, '""')}"`).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
    notify("CSV berhasil diekspor", "success");
  };

  // Filtering lists based on dropdown filters
  const filteredInboundList = useMemo(() => {
    return inboundTransactions.filter((item) => {
      const matchSupplier = inboundFilterSupplier ? item.supplier === inboundFilterSupplier : true;
      const matchCategory = inboundFilterCategory ? item.category === inboundFilterCategory : true;
      return matchSupplier && matchCategory;
    });
  }, [inboundTransactions, inboundFilterSupplier, inboundFilterCategory]);

  const filteredOutboundList = useMemo(() => {
    return outboundTransactions.filter((item) => {
      return outboundFilterCategory ? item.category === outboundFilterCategory : true;
    });
  }, [outboundTransactions, outboundFilterCategory]);

  const filteredStockList = useMemo(() => {
    const list = showKritisOnly ? stockItemsData.filter(item => item.alert) : stockItemsData;
    return list.filter((item) => {
      return stockFilterCategory ? item.category === stockFilterCategory : true;
    });
  }, [stockItemsData, showKritisOnly, stockFilterCategory]);

  // Paginated Slices
  const inboundVisible = filteredInboundList.slice((inboundPage - 1) * pageSizes["barang-masuk"], inboundPage * pageSizes["barang-masuk"]);
  const outboundVisible = filteredOutboundList.slice((outboundPage - 1) * pageSizes["barang-keluar"], outboundPage * pageSizes["barang-keluar"]);
  const stockVisible = filteredStockList.slice((stockPage - 1) * pageSizes.stok, stockPage * pageSizes.stok);
  const reportVisible = reportRowsData.slice((reportPage - 1) * pageSizes.laporan, reportPage * pageSizes.laporan);

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-[#090807] text-stone-100">
        <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,124,44,0.16),_transparent_40%),radial-gradient(circle_at_30%_20%,_rgba(255,255,255,0.03),_transparent_28%)]" />
          <div className="relative w-full max-w-[430px] border border-white/8 bg-[#11100d]/96 px-8 py-10 shadow-[0_40px_80px_rgba(0,0,0,0.5)] backdrop-blur-sm">
            <div className="mb-7 text-center">
              <p className="font-serif text-[32px] font-bold tracking-[-0.03em] text-stone-100">Masuk ke Akun</p>
              <p className="mt-1 text-[14px] text-stone-400">Gunakan email & password yang terdaftar</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="mb-2 block text-[12px] font-semibold tracking-[0.18em] text-stone-500">EMAIL</label>
                <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@sepatu.id" className="h-10 w-full border border-white/8 bg-white/[0.04] px-4 text-[14px] text-stone-100 outline-none transition placeholder:text-stone-500 focus:border-orange-500/50" />
              </div>
              <div>
                <label className="mb-2 block text-[12px] font-semibold tracking-[0.18em] text-stone-500">PASSWORD</label>
                <div className="relative">
                  <input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" className="h-10 w-full border border-white/8 bg-white/[0.04] px-4 pr-12 text-[14px] text-stone-100 outline-none transition placeholder:text-stone-500 focus:border-orange-500/50" />
                  <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center text-stone-500 transition hover:text-stone-200" aria-label="toggle password">
                    ◌
                  </button>
                </div>
              </div>

              <button type="submit" className="h-11 w-full bg-[#d5642a] text-[14px] font-semibold tracking-[0.18em] text-white transition hover:bg-[#df7036]">
                MASUK
              </button>
            </form>

            <div className="my-6 border-t border-white/8" />

            <div>
              <p className="mb-4 text-[12px] font-semibold tracking-[0.18em] text-stone-500">AKUN DEMO</p>
              <div className="space-y-2">
                {accountsLoading ? <div className="border border-white/8 bg-white/[0.03] px-4 py-3 text-[14px] text-stone-400">Memuat akun...</div> : null}
                {accounts.map((account) => (
                  <button key={account.email} type="button" onClick={() => useAccount(account)} className="flex w-full items-center justify-between border border-white/8 bg-white/[0.035] px-4 py-3 text-left transition hover:border-orange-500/35 hover:bg-white/[0.055]">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center bg-orange-900/35 text-[13px] font-semibold text-orange-300">{account.name.charAt(0)}</div>
                      <div>
                        <div className="text-[14px] font-semibold text-stone-100">{account.name}</div>
                        <div className="text-[12px] text-stone-400">{account.email}</div>
                      </div>
                    </div>
                    <div className="rounded-sm bg-black/25 px-2 py-1 text-[11px] text-stone-400">{account.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {notice ? <NoticeBar notice={notice} /> : null}
        </div>
      </main>
    );
  }

  const page = pageMeta[activeMenu];

  return (
    <main className="min-h-screen bg-[#0f0e0c] text-stone-100">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-[240px] shrink-0 border-r border-white/8 bg-[#151311] lg:flex lg:flex-col">
          <div className="border-b border-white/8 px-6 py-5">
            <div className="font-serif text-[28px] font-bold tracking-[0.3em] text-stone-100">SEPATU</div>
            <div className="mt-1 text-[12px] tracking-[0.3em] text-stone-500">ADMIN PANEL</div>
          </div>

          <nav className="flex-1 px-0 py-6">
            {sidebarItems.map((item) => {
              const active = activeMenu === item.key;
              return (
                <button key={item.key} type="button" onClick={() => setActiveMenu(item.key)} className={`flex h-14 w-full items-center gap-3 border-r-[3px] px-6 text-left transition ${active ? "border-[#d5642a] bg-[#2a1d15] text-[#e56f33]" : "border-transparent text-stone-400 hover:bg-white/[0.02] hover:text-stone-200"}`}>
                  <span className="flex h-5 w-5 items-center justify-center text-[15px]">{icon(item.icon)}</span>
                  <span className="text-[15px]">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="relative border-t border-white/8 p-4">
            <button type="button" onClick={() => setShowProfileMenu(!showProfileMenu)} className="flex w-full items-center gap-3 px-2 py-2 text-left hover:bg-white/[0.02] transition">
              <div className="flex h-10 w-10 items-center justify-center bg-[#53301e] text-[#e56f33] font-bold shrink-0">
                {currentUser?.name?.charAt(0) || "U"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-semibold text-stone-100 truncate">{currentUser?.name || "User"}</div>
                <div className="text-[13px] text-stone-500 truncate">{currentUser?.label || "User"}</div>
              </div>
              <span className="text-stone-500 text-[12px]">{showProfileMenu ? "▲" : "▼"}</span>
            </button>
            
            {showProfileMenu && (
              <div className="absolute bottom-16 left-4 z-50 w-[208px] border border-white/8 bg-[#161412] p-2 shadow-2xl">
                <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 px-3 py-2 text-left text-[14px] text-rose-400 hover:bg-white/[0.04]">
                  <span>⎋</span>
                  <span>Keluar / Logout</span>
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Content Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-[76px] items-center justify-between border-b border-white/8 bg-[#13110f] px-4 lg:px-8">
            <div>
              <h1 className="text-[20px] font-semibold text-stone-100">{page.title}</h1>
              <p className="text-[14px] text-stone-500">{page.subtitle}</p>
            </div>
            <div className="flex items-center gap-3 text-stone-400">
              <button type="button" className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[#e56f33]" onClick={() => notify("Tidak ada notifikasi baru", "info")}>
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d5642a] px-1 text-[10px] font-semibold text-white">2</span>
                <span>◔</span>
              </button>
              <div className="hidden h-6 border-l border-white/10 sm:block" />
              <span className="text-[14px]">{todayLabel}</span>
            </div>
          </header>

          <div className="relative flex-1 overflow-x-hidden overflow-y-auto px-4 py-6 lg:px-8">
            {/* Dashboard Content */}
            {activeMenu === "dashboard" ? (
              <div className="space-y-5">
                <div className="grid gap-4 xl:grid-cols-4">
                  {dashboardStats.map((stat) => (
                    <StatCard key={stat.label} label={stat.label} value={stat.value} caption={stat.caption} tone={stat.tone} glyph={icon(stat.icon)} />
                  ))}
                </div>

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
                  <Card className="overflow-hidden">
                    <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="text-[#e56f33]">↓</span>
                        <h2 className="text-[16px] font-semibold text-stone-100">Transaksi Masuk Terbaru</h2>
                      </div>
                      <button type="button" onClick={() => setActiveMenu("barang-masuk")} className="text-[13px] text-[#e56f33] transition hover:text-[#ff8b4e]">
                        Lihat Semua ›
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="min-w-full text-left text-[14px]">
                        <thead className="text-[12px] uppercase tracking-[0.12em] text-stone-500">
                          <tr className="border-b border-white/8">
                            <th className="px-5 py-4 font-medium">No. Faktur</th>
                            <th className="px-5 py-4 font-medium">Barang</th>
                            <th className="px-5 py-4 font-medium">Supplier</th>
                            <th className="px-5 py-4 font-medium">Jumlah</th>
                            <th className="px-5 py-4 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dashboardInbound.map((item) => (
                            <tr key={item.id} className="border-b border-white/8 text-stone-300">
                              <td className="px-5 py-4 font-mono text-[12px] text-[#e56f33]">{item.invoice}</td>
                              <td className="px-5 py-4 font-medium text-stone-100">{item.item}</td>
                              <td className="px-5 py-4">{item.supplier}</td>
                              <td className="px-5 py-4">{item.quantity} pcs</td>
                              <td className="px-5 py-4"><span className={`inline-flex min-w-[78px] items-center justify-center border px-2.5 py-1 text-[12px] ${statusClass(item.status)}`}>{item.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>

                  <Card>
                    <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="text-[#f0b400]">◔</span>
                        <h2 className="text-[16px] font-semibold text-stone-100">Stok Kritis</h2>
                      </div>
                      <button type="button" onClick={() => setActiveMenu("stok")} className="text-[13px] text-[#e56f33] transition hover:text-[#ff8b4e]">
                        Lihat Stok ›
                      </button>
                    </div>
                    {criticalStock ? (
                      <div className="p-5 animate-pulse">
                        <div className="text-[15px] font-medium text-stone-100">{criticalStock.item}</div>
                        <div className="mt-1 text-[13px] text-stone-500">Min: {criticalStock.minimum} pcs</div>
                        <div className="mt-6 flex items-center justify-between">
                          <div className="text-[13px] text-stone-500">Sisa tersedia</div>
                          <div className="bg-rose-900/45 px-3 py-1 text-[13px] text-rose-300 font-semibold">{criticalStock.closing} pcs</div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-5 text-stone-500 text-[14px]">Stok semua barang aman.</div>
                    )}
                  </Card>
                </div>

                <Card className="overflow-hidden">
                  <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="text-[#e56f33]">↑</span>
                      <h2 className="text-[16px] font-semibold text-stone-100">Transaksi Keluar Terbaru</h2>
                    </div>
                    <button type="button" onClick={() => setActiveMenu("barang-keluar")} className="text-[13px] text-[#e56f33] transition hover:text-[#ff8b4e]">
                      Lihat Semua ›
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-[14px]">
                      <thead className="text-[12px] uppercase tracking-[0.12em] text-stone-500">
                        <tr className="border-b border-white/8">
                          <th className="px-5 py-4 font-medium">No. Referensi</th>
                          <th className="px-5 py-4 font-medium">Barang</th>
                          <th className="px-5 py-4 font-medium">Tujuan</th>
                          <th className="px-5 py-4 font-medium">Total</th>
                          <th className="px-5 py-4 font-medium">Kasir</th>
                          <th className="px-5 py-4 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboardOutbound.map((item) => (
                          <tr key={item.id} className="border-b border-white/8 text-stone-300">
                            <td className="px-5 py-4 font-mono text-[12px] text-[#e56f33]">{item.reference}</td>
                            <td className="px-5 py-4 font-medium text-stone-100">{item.item}</td>
                            <td className="px-5 py-4">{item.destination}</td>
                            <td className="px-5 py-4 font-semibold text-stone-100">{currency(item.total)}</td>
                            <td className="px-5 py-4">{item.cashier}</td>
                            <td className="px-5 py-4"><span className={`inline-flex min-w-[84px] items-center justify-center border px-2.5 py-1 text-[12px] ${statusClass(item.status)}`}>{item.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <ActionCard title="Tambah Barang Masuk" description="Catat penerimaan stok baru" glyph="↓" onClick={() => { setShowInboundModal(true); }} />
                  <ActionCard title="Catat Barang Keluar" description="Proses pengeluaran barang" glyph="↑" onClick={() => { setShowOutboundModal(true); }} />
                  <ActionCard title="Cek Stok" description="Pantau ketersediaan barang" glyph="▣" onClick={() => setActiveMenu("stok")} />
                  <ActionCard title="Buat Laporan" description="Ekspor & cetak laporan" glyph="⎙" onClick={() => setActiveMenu("laporan")} />
                </div>
              </div>
            ) : null}

            {/* Barang Masuk Content */}
            {activeMenu === "barang-masuk" ? (
              <div className="space-y-5">
                <div className="grid gap-4 xl:grid-cols-4">
                  <StatCard label="Total Diterima" value={`${inboundStats.diterimaCount} transaksi`} tone="emerald" glyph="↓" />
                  <StatCard label="Menunggu Konfirmasi" value={`${inboundStats.pendingCount} transaksi`} tone="amber" glyph="◔" />
                  <StatCard label="Nilai Penerimaan" value={currency(inboundStats.nominalTotal)} tone="orange" glyph="↗" />
                  <StatCard label="Total Item Masuk" value={`${inboundStats.quantityTotal || 0} pcs`} tone="cyan" glyph="▣" />
                </div>

                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                  <label className="flex h-11 flex-1 items-center border border-white/8 bg-white/[0.035] px-4 text-stone-500">
                    <span className="mr-3">⌕</span>
                    <input value={searchInbound} onChange={(event) => setSearchInbound(event.target.value)} placeholder="Cari faktur, barang, supplier..." className="w-full bg-transparent text-[14px] text-stone-100 outline-none placeholder:text-stone-500" />
                  </label>
                  <div className="flex gap-2">
                    <select value={inboundFilterSupplier} onChange={(e) => setInboundFilterSupplier(e.target.value)} className="h-11 border border-white/8 bg-white/[0.035] px-4 text-[14px] text-stone-300 outline-none">
                      <option value="" className="bg-[#14120f]">Semua Supplier</option>
                      {inboundOptions.supplier.map((s: any) => (
                        <option key={s.id} value={s.name} className="bg-[#14120f]">{s.name}</option>
                      ))}
                    </select>
                    <select value={inboundFilterCategory} onChange={(e) => setInboundFilterCategory(e.target.value)} className="h-11 border border-white/8 bg-white/[0.035] px-4 text-[14px] text-stone-300 outline-none">
                      <option value="" className="bg-[#14120f]">Semua Kategori</option>
                      {categoriesList.map((c) => (
                        <option key={c} value={c} className="bg-[#14120f]">{c}</option>
                      ))}
                    </select>
                  </div>
                  <button type="button" onClick={() => { setShowInboundModal(true); }} className="inline-flex h-11 items-center justify-center gap-2 bg-[#d5642a] px-5 text-[14px] font-semibold text-white transition hover:bg-[#df7036]">
                    <span className="text-[18px] leading-none">+</span>
                    <span>Tambah Barang Masuk</span>
                  </button>
                </div>

                <Card className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-[14px]">
                      <thead className="text-[12px] uppercase tracking-[0.12em] text-stone-500">
                        <tr className="border-b border-white/8">
                          <th className="px-4 py-4 font-medium">No. Faktur</th>
                          <th className="px-4 py-4 font-medium">Tanggal</th>
                          <th className="px-4 py-4 font-medium">Supplier</th>
                          <th className="px-4 py-4 font-medium">Nama Barang</th>
                          <th className="px-4 py-4 font-medium">Kategori</th>
                          <th className="px-4 py-4 font-medium">Jumlah</th>
                          <th className="px-4 py-4 font-medium">Harga Satuan</th>
                          <th className="px-4 py-4 font-medium">Total</th>
                          <th className="px-4 py-4 font-medium">Penerima</th>
                          <th className="px-4 py-4 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inboundVisible.map((item) => (
                          <tr key={item.id} className="border-b border-white/8 text-stone-300">
                            <td className="px-4 py-4 font-mono text-[12px] text-[#e56f33]">{item.invoice}</td>
                            <td className="px-4 py-4">{item.date}</td>
                            <td className="px-4 py-4">{item.supplier}</td>
                            <td className="px-4 py-4 font-semibold text-stone-100">{item.item}</td>
                            <td className="px-4 py-4"><span className="bg-white/[0.04] px-3 py-1 text-[12px] text-stone-400">{item.category}</span></td>
                            <td className="px-4 py-4">{item.quantity} pcs</td>
                            <td className="px-4 py-4">{currency(item.unitPrice)}</td>
                            <td className="px-4 py-4 font-semibold text-stone-100">{currency(item.total)}</td>
                            <td className="px-4 py-4">{item.receiver}</td>
                            <td className="px-4 py-4"><span className={`inline-flex min-w-[78px] items-center justify-center border px-2 py-0.5 text-[11px] ${statusClass(item.status)}`}>{item.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Pagination total={filteredInboundList.length} page={inboundPage} pageSize={pageSizes["barang-masuk"]} onChange={setInboundPage} label={`Menampilkan ${inboundVisible.length} dari ${filteredInboundList.length} data`} />
                </Card>
              </div>
            ) : null}

            {/* Barang Keluar Content */}
            {activeMenu === "barang-keluar" ? (
              <div className="space-y-5">
                <div className="grid gap-4 xl:grid-cols-4">
                  <StatCard label="Transaksi Selesai" value={`${outboundStats.selesaiCount} transaksi`} tone="emerald" glyph="↓" />
                  <StatCard label="Sedang Diproses" value={`${outboundStats.prosesCount} transaksi`} tone="cyan" glyph="◔" />
                  <StatCard label="Total Pendapatan" value={currency(outboundStats.nominalTotal)} tone="orange" glyph="↗" />
                  <StatCard label="Item Terjual" value={`${outboundStats.quantityTotal || 0} pcs`} tone="amber" glyph="▣" />
                </div>

                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                  <label className="flex h-11 flex-1 items-center border border-white/8 bg-white/[0.035] px-4 text-stone-500">
                    <span className="mr-3">⌕</span>
                    <input value={searchOutbound} onChange={(event) => setSearchOutbound(event.target.value)} placeholder="Cari referensi, barang, tujuan..." className="w-full bg-transparent text-[14px] text-stone-100 outline-none placeholder:text-stone-500" />
                  </label>
                  <select value={outboundFilterCategory} onChange={(e) => setOutboundFilterCategory(e.target.value)} className="h-11 border border-white/8 bg-white/[0.035] px-4 text-[14px] text-stone-300 outline-none">
                    <option value="" className="bg-[#14120f]">Semua Kategori</option>
                    {categoriesList.map((c) => (
                      <option key={c} value={c} className="bg-[#14120f]">{c}</option>
                    ))}
                  </select>
                  <button type="button" onClick={() => { setShowOutboundModal(true); }} className="inline-flex h-11 items-center justify-center gap-2 bg-[#d5642a] px-5 text-[14px] font-semibold text-white transition hover:bg-[#df7036]">
                    <span className="text-[18px] leading-none">+</span>
                    <span>Catat Barang Keluar</span>
                  </button>
                </div>

                <Card className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-[14px]">
                      <thead className="text-[12px] uppercase tracking-[0.12em] text-stone-500">
                        <tr className="border-b border-white/8">
                          <th className="px-5 py-4 font-medium">No. Referensi</th>
                          <th className="px-5 py-4 font-medium">Tanggal</th>
                          <th className="px-5 py-4 font-medium">Tujuan</th>
                          <th className="px-5 py-4 font-medium">Nama Barang</th>
                          <th className="px-5 py-4 font-medium">Kategori</th>
                          <th className="px-5 py-4 font-medium">Jumlah</th>
                          <th className="px-5 py-4 font-medium">Harga Jual</th>
                          <th className="px-5 py-4 font-medium">Total</th>
                          <th className="px-5 py-4 font-medium">Kasir</th>
                          <th className="px-5 py-4 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {outboundVisible.map((item) => (
                          <tr key={item.id} className="border-b border-white/8 text-stone-300">
                            <td className="px-5 py-4 font-mono text-[12px] text-[#e56f33]">{item.reference}</td>
                            <td className="px-5 py-4">{item.date}</td>
                            <td className="px-5 py-4 font-medium text-stone-100">{item.destination}</td>
                            <td className="px-5 py-4 font-semibold text-stone-100">{item.item}</td>
                            <td className="px-5 py-4"><span className="bg-white/[0.04] px-3 py-1 text-[12px] text-stone-400">{item.category}</span></td>
                            <td className="px-5 py-4">{item.quantity} pcs</td>
                            <td className="px-5 py-4">{currency(item.sellingPrice)}</td>
                            <td className="px-5 py-4 font-semibold text-stone-100">{currency(item.total)}</td>
                            <td className="px-5 py-4">{item.cashier}</td>
                            <td className="px-5 py-4"><span className={`inline-flex min-w-[84px] items-center justify-center border px-2.5 py-0.5 text-[11px] ${statusClass(item.status)}`}>{item.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Pagination total={filteredOutboundList.length} page={outboundPage} pageSize={pageSizes["barang-keluar"]} onChange={setOutboundPage} label={`Menampilkan ${outboundVisible.length} dari ${filteredOutboundList.length} data`} />
                </Card>
              </div>
            ) : null}

            {/* Stok Content */}
            {activeMenu === "stok" ? (
              <div className="space-y-5">
                <div className="grid gap-4 xl:grid-cols-4">
                  <StatCard label="Nilai Total Stok" value={currency(stockStats.stockNominalTotal)} tone="orange" glyph="↗" />
                  <StatCard label="Total Jenis Produk" value={`${stockStats.stockTypesCount} jenis`} tone="cyan" glyph="▣" />
                  <StatCard label="Stok Aman" value={`${stockStats.stockAmanCount} produk`} tone="emerald" glyph="↓" />
                  <StatCard label="Stok Kritis" value={`${stockStats.stockKritisCount} produk`} caption="Perlu restock" tone="rose" glyph="!" />
                </div>

                <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
                  <label className="flex h-11 flex-1 items-center border border-white/8 bg-white/[0.035] px-4 text-stone-500">
                    <span className="mr-3">⌕</span>
                    <input value={searchStock} onChange={(event) => setSearchStock(event.target.value)} placeholder="Cari kode, nama, atau supplier..." className="w-full bg-transparent text-[14px] text-stone-100 outline-none placeholder:text-stone-500" />
                  </label>
                  <select value={stockFilterCategory} onChange={(e) => setStockFilterCategory(e.target.value)} className="h-11 border border-white/8 bg-white/[0.035] px-4 text-[14px] text-stone-300 outline-none">
                    <option value="" className="bg-[#14120f]">Semua Kategori</option>
                    {categoriesList.map((c) => (
                      <option key={c} value={c} className="bg-[#14120f]">{c}</option>
                    ))}
                  </select>
                  <button type="button" onClick={() => setShowKritisOnly(!showKritisOnly)} className={`h-11 border px-5 text-[14px] transition ${showKritisOnly ? "border-rose-500 bg-rose-500/10 text-rose-300" : "border-white/8 bg-white/[0.035] text-stone-300 hover:border-rose-500/40"}`}>
                    {showKritisOnly ? "Tampilkan Semua" : "Tampilkan Kritis Saja"}
                  </button>
                </div>

                <Card className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-[14px]">
                      <thead className="text-[12px] uppercase tracking-[0.12em] text-stone-500">
                        <tr className="border-b border-white/8">
                          <th className="px-5 py-4 font-medium">Kode SKU</th>
                          <th className="px-5 py-4 font-medium">Nama Barang</th>
                          <th className="px-5 py-4 font-medium">Kategori</th>
                          <th className="px-5 py-4 font-medium">Supplier</th>
                          <th className="px-5 py-4 font-medium">Stok Awal</th>
                          <th className="px-5 py-4 font-medium">Masuk</th>
                          <th className="px-5 py-4 font-medium">Keluar</th>
                          <th className="px-5 py-4 font-medium">Stok Akhir</th>
                          <th className="px-5 py-4 font-medium">Harga Beli</th>
                          <th className="px-5 py-4 font-medium">Harga Jual</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stockVisible.map((item) => (
                          <tr key={item.id} className={`border-b border-white/8 text-stone-300 ${item.alert ? "bg-rose-950/30" : ""}`}>
                            <td className="px-5 py-4 font-mono text-[12px] text-[#e56f33]">{item.sku}</td>
                            <td className="px-5 py-4 font-semibold text-stone-100">{item.item}</td>
                            <td className="px-5 py-4"><span className="bg-white/[0.04] px-3 py-1 text-[12px] text-stone-400">{item.category}</span></td>
                            <td className="px-5 py-4">{item.supplier}</td>
                            <td className="px-5 py-4">{item.opening}</td>
                            <td className="px-5 py-4 text-emerald-400">+{item.inbound}</td>
                            <td className="px-5 py-4 text-rose-400">-{item.outbound}</td>
                            <td className={`px-5 py-4 font-semibold ${item.alert ? "text-rose-300" : "text-stone-100"}`}>{item.closing} pcs</td>
                            <td className="px-5 py-4">{currency(item.buyPrice)}</td>
                            <td className="px-5 py-4">{currency(item.sellPrice)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Pagination total={filteredStockList.length} page={stockPage} pageSize={pageSizes.stok} onChange={setStockPage} label={`Menampilkan ${stockVisible.length} dari ${filteredStockList.length} produk`} />
                </Card>
              </div>
            ) : null}

            {/* Laporan Content */}
            {activeMenu === "laporan" ? (
              <div className="space-y-5">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex gap-3">
                    <label className="flex h-10 items-center gap-3 border border-white/8 bg-white/[0.035] px-4 text-[14px] text-stone-400">
                      <span>Dari</span>
                      <input type="date" value={reportRangeStart} onChange={(event) => setReportRangeStart(event.target.value)} className="bg-transparent text-stone-100 outline-none w-36" />
                    </label>
                    <label className="flex h-10 items-center gap-3 border border-white/8 bg-white/[0.035] px-4 text-[14px] text-stone-400">
                      <span>Sampai</span>
                      <input type="date" value={reportRangeEnd} onChange={(event) => setReportRangeEnd(event.target.value)} className="bg-transparent text-stone-100 outline-none w-36" />
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => window.print()} className="inline-flex h-10 items-center gap-2 border border-white/8 bg-white/[0.035] px-4 text-[14px] text-stone-300">
                      <span>⎙</span>
                      <span>Cetak</span>
                    </button>
                    <div className="relative">
                      <button type="button" onClick={() => setShowExportMenu((value) => !value)} className="inline-flex h-10 items-center gap-2 bg-[#d5642a] px-4 text-[14px] font-semibold text-white transition hover:bg-[#df7036]">
                        <span>⇩</span>
                        <span>Ekspor CSV</span>
                      </button>
                      {showExportMenu ? (
                        <div className="absolute right-0 top-12 z-20 w-56 border border-white/8 bg-[#161412] p-2 shadow-2xl">
                          <button type="button" className="flex w-full items-center justify-between px-3 py-2 text-left text-[14px] text-stone-300 hover:bg-white/[0.04]" onClick={() => { exportCsv(reportRowsData, `laporan-${selectedReportTab}.csv`); setShowExportMenu(false); }}>
                            <span>Ekspor Laporan ({selectedReportTab})</span>
                            <span>CSV</span>
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-4">
                  <StatCard label="Total Penerimaan" value={currency(reportStats.nominalIn)} tone="emerald" glyph="↓" />
                  <StatCard label="Total Penjualan" value={currency(reportStats.nominalOut)} tone="orange" glyph="up" />
                  <StatCard label="Harga Pokok Penjualan (HPP)" value={currency(reportStats.hppTotal)} tone="cyan" glyph="boxes" />
                  <StatCard label="Laba Kotor" value={currency(reportStats.profit)} caption={reportStats.profit >= 0 ? "Surplus" : "Defisit"} tone={reportStats.profit >= 0 ? "emerald" : "orange"} glyph="chart" />
                </div>

                <div className="flex flex-wrap gap-8 border-b border-white/8 text-[14px] text-stone-500">
                  {[
                    ["masuk", "Laporan Masuk"],
                    ["keluar", "Laporan Keluar"],
                    ["stok", "Laporan Stok"],
                  ].map(([key, label]) => (
                    <button key={key} type="button" className={`pb-3 transition ${selectedReportTab === key ? "border-b-2 border-[#d5642a] text-stone-100" : "hover:text-stone-200"}`} onClick={() => setSelectedReportTab(key as any)}>
                      {label}
                    </button>
                  ))}
                </div>

                <Card className="overflow-hidden">
                  <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
                    <h2 className="text-[16px] font-semibold text-stone-100">Detail Laporan {selectedReportTab.toUpperCase()}</h2>
                    <span className="text-[13px] text-stone-500">{reportRowsData.length} baris data</span>
                  </div>
                  <div className="overflow-x-auto">
                    {selectedReportTab === "masuk" && (
                      <table className="min-w-full text-left text-[14px]">
                        <thead className="text-[12px] uppercase tracking-[0.12em] text-stone-500"><tr className="border-b border-white/8"><th className="px-5 py-4">Tanggal</th><th className="px-5 py-4">No. Faktur</th><th className="px-5 py-4">Supplier</th><th className="px-5 py-4">Barang</th><th className="px-5 py-4">Jumlah</th><th className="px-5 py-4">Harga Satuan</th><th className="px-5 py-4">Total</th><th className="px-5 py-4">Status</th></tr></thead>
                        <tbody>
                          {reportVisible.map((item, idx) => (
                            <tr key={idx} className="border-b border-white/8 text-stone-300">
                              <td className="px-5 py-4">{item.date}</td>
                              <td className="px-5 py-4 font-mono text-[12px] text-[#e56f33]">{item.invoice}</td>
                              <td className="px-5 py-4 font-medium text-stone-100">{item.supplier}</td>
                              <td className="px-5 py-4 font-semibold text-stone-100">{item.item}</td>
                              <td className="px-5 py-4">{item.quantity} pcs</td>
                              <td className="px-5 py-4">{currency(item.unitPrice)}</td>
                              <td className="px-5 py-4 font-semibold text-stone-100">{currency(item.total)}</td>
                              <td className="px-5 py-4"><span className={`inline-flex min-w-[84px] items-center justify-center border px-2 py-0.5 text-[11px] ${statusClass(item.status)}`}>{item.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}

                    {selectedReportTab === "keluar" && (
                      <table className="min-w-full text-left text-[14px]">
                        <thead className="text-[12px] uppercase tracking-[0.12em] text-stone-500"><tr className="border-b border-white/8"><th className="px-5 py-4">Tanggal</th><th className="px-5 py-4">No. Referensi</th><th className="px-5 py-4">Tujuan</th><th className="px-5 py-4">Barang</th><th className="px-5 py-4">Jumlah</th><th className="px-5 py-4">Harga Jual</th><th className="px-5 py-4">Total</th><th className="px-5 py-4">Status</th></tr></thead>
                        <tbody>
                          {reportVisible.map((item, idx) => (
                            <tr key={idx} className="border-b border-white/8 text-stone-300">
                              <td className="px-5 py-4">{item.date}</td>
                              <td className="px-5 py-4 font-mono text-[12px] text-[#e56f33]">{item.reference}</td>
                              <td className="px-5 py-4 font-medium text-stone-100">{item.destination}</td>
                              <td className="px-5 py-4 font-semibold text-stone-100">{item.item}</td>
                              <td className="px-5 py-4">{item.quantity} pcs</td>
                              <td className="px-5 py-4">{currency(item.sellingPrice)}</td>
                              <td className="px-5 py-4 font-semibold text-stone-100">{currency(item.total)}</td>
                              <td className="px-5 py-4"><span className={`inline-flex min-w-[84px] items-center justify-center border px-2 py-0.5 text-[11px] ${statusClass(item.status)}`}>{item.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}

                    {selectedReportTab === "stok" && (
                      <table className="min-w-full text-left text-[14px]">
                        <thead className="text-[12px] uppercase tracking-[0.12em] text-stone-500"><tr className="border-b border-white/8"><th className="px-5 py-4">Kode SKU</th><th className="px-5 py-4">Nama Barang</th><th className="px-5 py-4">Kategori</th><th className="px-5 py-4">Awal</th><th className="px-5 py-4">Masuk</th><th className="px-5 py-4">Keluar</th><th className="px-5 py-4">Akhir</th><th className="px-5 py-4">Harga Beli</th><th className="px-5 py-4">Harga Jual</th></tr></thead>
                        <tbody>
                          {reportVisible.map((item, idx) => (
                            <tr key={idx} className="border-b border-white/8 text-stone-300">
                              <td className="px-5 py-4 font-mono text-[12px] text-[#e56f33]">{item.sku}</td>
                              <td className="px-5 py-4 font-semibold text-stone-100">{item.item}</td>
                              <td className="px-5 py-4"><span className="bg-white/[0.04] px-3 py-1 text-[12px] text-stone-400">{item.category}</span></td>
                              <td className="px-5 py-4">{item.opening}</td>
                              <td className="px-5 py-4 text-emerald-400">+{item.inbound}</td>
                              <td className="px-5 py-4 text-rose-400">-{item.outbound}</td>
                              <td className="px-5 py-4 font-semibold text-stone-100">{item.closing} pcs</td>
                              <td className="px-5 py-4">{currency(item.buyPrice)}</td>
                              <td className="px-5 py-4">{currency(item.sellPrice)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                  <Pagination total={reportRowsData.length} page={reportPage} pageSize={pageSizes.laporan} onChange={setReportPage} label={`Menampilkan ${reportVisible.length} dari ${reportRowsData.length} data`} />
                </Card>
              </div>
            ) : null}

            {/* Settings Content */}
            {activeMenu === "pengaturan" ? (
              <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)]">
                {/* Settings Sidebar Tabs */}
                <Card className="overflow-hidden self-start">
                  {settingsTabs.map((tab) => (
                    <button key={tab.key} type="button" onClick={() => setSelectedSettingsTab(tab.key)} className={`flex h-14 w-full items-center gap-3 border-b border-white/8 px-5 text-left transition ${selectedSettingsTab === tab.key ? "bg-[#2a1d15] text-[#e56f33]" : "text-stone-400 hover:bg-white/[0.03] hover:text-stone-200"}`}>
                      <span>{icon(tab.icon)}</span>
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </Card>

                {/* Profil Tab */}
                {selectedSettingsTab === "profil" && (
                  <Card className="overflow-hidden">
                    <div className="border-b border-white/8 px-6 py-5"><h2 className="text-[18px] font-semibold text-stone-100">Profil Pengguna</h2></div>
                    <div className="px-6 py-6">
                      <div className="flex flex-col gap-6 border-b border-white/8 pb-6 lg:flex-row lg:items-center">
                        <div className="flex h-20 w-20 items-center justify-center bg-[#53301e] text-[34px] text-[#e56f33] font-bold">
                          {currentUser?.name?.charAt(0) || "U"}
                        </div>
                        <div>
                          <div className="text-[20px] font-semibold text-stone-100">{profileForm.name}</div>
                          <div className="text-[14px] text-stone-500">{currentUser?.label || "Admin"}</div>
                        </div>
                      </div>
                      <div className="grid gap-4 pt-6 lg:grid-cols-2">
                        <Field label="Nama Lengkap" value={profileForm.name} readOnly={false} onChange={v => setProfileForm(p => ({ ...p, name: v }))} />
                        <Field label="Jabatan" value={currentUser?.label || "Admin"} readOnly={true} />
                        <Field label="Email" value={profileForm.email} readOnly={true} />
                        <Field label="Telepon" value={profileForm.phone} readOnly={false} onChange={v => setProfileForm(p => ({ ...p, phone: v }))} />
                      </div>
                      <div className="mt-6 border-t border-white/8 pt-6">
                        <h3 className="text-[15px] font-semibold uppercase tracking-[0.16em] text-stone-500">Ubah Password</h3>
                        <div className="mt-4 grid gap-4 lg:grid-cols-2">
                          <Field label="Password Lama" value={profileForm.oldPassword} type="password" readOnly={false} onChange={v => setProfileForm(p => ({ ...p, oldPassword: v }))} />
                          <Field label="Password Baru" value={profileForm.newPassword} type="password" readOnly={false} onChange={v => setProfileForm(p => ({ ...p, newPassword: v }))} />
                        </div>
                      </div>
                      <div className="mt-8 flex justify-end">
                        <button type="button" onClick={handleUpdateProfile} className="inline-flex h-12 items-center gap-2 bg-[#d5642a] px-5 text-[15px] font-semibold text-white transition hover:bg-[#df7036]">
                          <span>▣</span>
                          <span>Simpan Perubahan</span>
                        </button>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Info Toko Tab */}
                {selectedSettingsTab === "toko" && (
                  <Card className="overflow-hidden">
                    <div className="border-b border-white/8 px-6 py-5"><h2 className="text-[18px] font-semibold text-stone-100">Informasi Toko</h2></div>
                    <div className="px-6 py-6">
                      <div className="grid gap-4">
                        <Field label="Nama Toko" value={tokoForm.name} readOnly={false} onChange={v => setTokoForm(p => ({ ...p, name: v }))} />
                        <Field label="Alamat Toko" value={tokoForm.address} readOnly={false} onChange={v => setTokoForm(p => ({ ...p, address: v }))} />
                        <Field label="Telepon" value={tokoForm.phone} readOnly={false} onChange={v => setTokoForm(p => ({ ...p, phone: v }))} />
                        <Field label="Email Toko" value={tokoForm.email} readOnly={false} onChange={v => setTokoForm(p => ({ ...p, email: v }))} />
                      </div>
                      <div className="mt-8 flex justify-end">
                        <button type="button" onClick={handleUpdateToko} className="inline-flex h-12 items-center gap-2 bg-[#d5642a] px-5 text-[15px] font-semibold text-white transition hover:bg-[#df7036]">
                          <span>▣</span>
                          <span>Simpan Perubahan</span>
                        </button>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Manajemen Pengguna Tab */}
                {selectedSettingsTab === "pengguna" && (
                  <Card className="overflow-hidden">
                    <div className="flex items-center justify-between border-b border-white/8 px-6 py-5">
                      <h2 className="text-[18px] font-semibold text-stone-100">Manajemen Pengguna</h2>
                      <button type="button" onClick={() => { setShowUserModal(true); setUserForm({ id: "", name: "", email: "", password: "", role: "admin", phone: "" }); }} className="bg-[#d5642a] px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-[#df7036]">
                        + Tambah User
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="min-w-full text-left text-[14px]">
                        <thead className="text-[12px] uppercase tracking-[0.12em] text-stone-500"><tr className="border-b border-white/8"><th className="px-5 py-4">Nama Lengkap</th><th className="px-5 py-4">Username / Email</th><th className="px-5 py-4">Peran</th><th className="px-5 py-4">Telepon</th><th className="px-5 py-4 text-right">Aksi</th></tr></thead>
                        <tbody>
                          {settingsUsers.map((u) => (
                            <tr key={u.id} className="border-b border-white/8 text-stone-300">
                              <td className="px-5 py-4 font-semibold text-stone-100">{u.name}</td>
                              <td className="px-5 py-4">{u.email}</td>
                              <td className="px-5 py-4"><span className="bg-white/[0.04] px-3 py-1 text-[12px] text-stone-400">{u.role}</span></td>
                              <td className="px-5 py-4">{u.phone || "-"}</td>
                              <td className="px-5 py-4 text-right">
                                <button type="button" onClick={() => handleManageUser("delete", u)} className="text-rose-400 hover:text-rose-300 font-semibold" disabled={currentUser?.email === u.email}>
                                  Hapus
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                )}

                {/* Kategori Tab */}
                {selectedSettingsTab === "kategori" && (
                  <Card className="overflow-hidden">
                    <div className="flex items-center justify-between border-b border-white/8 px-6 py-5">
                      <h2 className="text-[18px] font-semibold text-stone-100">Daftar Kategori</h2>
                      <button type="button" onClick={() => { setShowCategoryModal(true); setCategoryForm({ id: "", name: "", description: "" }); }} className="bg-[#d5642a] px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-[#df7036]">
                        + Tambah Kategori
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="min-w-full text-left text-[14px]">
                        <thead className="text-[12px] uppercase tracking-[0.12em] text-stone-500"><tr className="border-b border-white/8"><th className="px-5 py-4">Nama Kategori</th><th className="px-5 py-4">Deskripsi</th><th className="px-5 py-4 text-right">Aksi</th></tr></thead>
                        <tbody>
                          {settingsCategories.map((c) => (
                            <tr key={c.id} className="border-b border-white/8 text-stone-300">
                              <td className="px-5 py-4 font-semibold text-stone-100">{c.name}</td>
                              <td className="px-5 py-4">{c.description || "-"}</td>
                              <td className="px-5 py-4 text-right">
                                <button type="button" onClick={() => handleManageCategory("delete", c)} className="text-rose-400 hover:text-rose-300 font-semibold">
                                  Hapus
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                )}

                {/* Supplier Tab */}
                {selectedSettingsTab === "supplier" && (
                  <Card className="overflow-hidden">
                    <div className="flex items-center justify-between border-b border-white/8 px-6 py-5">
                      <h2 className="text-[18px] font-semibold text-stone-100">Daftar Supplier</h2>
                      <button type="button" onClick={() => { setShowSupplierModal(true); setSupplierForm({ id: "", name: "", contact: "", phone: "", address: "" }); }} className="bg-[#d5642a] px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-[#df7036]">
                        + Tambah Supplier
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="min-w-full text-left text-[14px]">
                        <thead className="text-[12px] uppercase tracking-[0.12em] text-stone-500"><tr className="border-b border-white/8"><th className="px-5 py-4">Nama Supplier</th><th className="px-5 py-4">Kontak</th><th className="px-5 py-4">Telepon</th><th className="px-5 py-4">Alamat</th><th className="px-5 py-4 text-right">Aksi</th></tr></thead>
                        <tbody>
                          {settingsSuppliers.map((s) => (
                            <tr key={s.id} className="border-b border-white/8 text-stone-300">
                              <td className="px-5 py-4 font-semibold text-stone-100">{s.name}</td>
                              <td className="px-5 py-4">{s.contact || "-"}</td>
                              <td className="px-5 py-4">{s.phone || "-"}</td>
                              <td className="px-5 py-4">{s.address || "-"}</td>
                              <td className="px-5 py-4 text-right">
                                <button type="button" onClick={() => handleManageSupplier("delete", s)} className="text-rose-400 hover:text-rose-300 font-semibold">
                                  Hapus
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                )}
              </div>
            ) : null}

            {/* Inbound Transaction Modal */}
            {showInboundModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-xs">
                <form onSubmit={handleAddInbound} className="w-full max-w-lg border border-white/10 bg-[#14120f] p-6 shadow-2xl space-y-4">
                  <h3 className="text-[20px] font-semibold text-stone-100">Tambah Barang Masuk</h3>
                  <p className="text-[13px] text-stone-400">Restock inventory dari supplier resmi.</p>
                  
                  <div className="space-y-3">
                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-400">Pilih Sepatu</span>
                      <select required value={inboundForm.id_barang} onChange={e => {
                        const sId = e.target.value;
                        const shoe = inboundOptions.barang.find((b: any) => String(b.id) === sId);
                        setInboundForm(p => ({ ...p, id_barang: sId, harga_satuan: shoe ? String(shoe.harga) : "" }));
                      }} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none">
                        <option value="" className="bg-[#14120f]">-- Pilih Barang --</option>
                        {inboundOptions.barang.map((b: any) => (
                          <option key={b.id} value={b.id} className="bg-[#14120f]">{b.name}</option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-400">Pilih Supplier</span>
                      <select required value={inboundForm.id_supplier} onChange={e => setInboundForm(p => ({ ...p, id_supplier: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none">
                        <option value="" className="bg-[#14120f]">-- Pilih Supplier --</option>
                        {inboundOptions.supplier.map((s: any) => (
                          <option key={s.id} value={s.id} className="bg-[#14120f]">{s.name}</option>
                        ))}
                      </select>
                    </label>

                    <div className="grid grid-cols-2 gap-4">
                      <label className="block">
                        <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-400">Jumlah</span>
                        <input required type="number" min="1" value={inboundForm.jumlah} onChange={e => setInboundForm(p => ({ ...p, jumlah: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none" />
                      </label>

                      <label className="block">
                        <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-400">Harga Satuan (Beli)</span>
                        <input required type="number" value={inboundForm.harga_satuan} onChange={e => setInboundForm(p => ({ ...p, harga_satuan: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none" />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <label className="block">
                        <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-400">Status</span>
                        <select value={inboundForm.status} onChange={e => setInboundForm(p => ({ ...p, status: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none">
                          <option value="pending" className="bg-[#14120f]">Pending</option>
                          <option value="diterima" className="bg-[#14120f]">Diterima</option>
                          <option value="ditolak" className="bg-[#14120f]">Ditolak</option>
                        </select>
                      </label>

                      <label className="block">
                        <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-400">Tanggal Masuk</span>
                        <input type="date" value={inboundForm.tanggal_masuk} onChange={e => setInboundForm(p => ({ ...p, tanggal_masuk: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none" />
                      </label>
                    </div>

                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-400">Keterangan</span>
                      <textarea value={inboundForm.keterangan} onChange={e => setInboundForm(p => ({ ...p, keterangan: e.target.value }))} className="w-full border border-white/8 bg-white/[0.04] px-3 py-2 text-[14px] text-stone-100 outline-none h-16 resize-none" />
                    </label>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button type="button" onClick={() => setShowInboundModal(false)} className="h-10 border border-white/8 bg-white/[0.03] px-4 text-[13px] text-stone-300 hover:bg-white/[0.06]">Batal</button>
                    <button type="submit" className="h-10 bg-[#d5642a] px-5 text-[13px] font-semibold text-white transition hover:bg-[#df7036]">Simpan</button>
                  </div>
                </form>
              </div>
            )}

            {/* Outbound Transaction Modal */}
            {showOutboundModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-xs">
                <form onSubmit={handleAddOutbound} className="w-full max-w-lg border border-white/10 bg-[#14120f] p-6 shadow-2xl space-y-4">
                  <h3 className="text-[20px] font-semibold text-stone-100">Catat Barang Keluar</h3>
                  <p className="text-[13px] text-stone-400">Proses penjualan atau mutasi barang keluar.</p>
                  
                  <div className="space-y-3">
                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-400">Pilih Sepatu</span>
                      <select required value={outboundForm.id_barang} onChange={e => {
                        const sId = e.target.value;
                        const shoe = outboundOptions.barang.find((b: any) => String(b.id) === sId);
                        setOutboundForm(p => ({ ...p, id_barang: sId, harga_jual: shoe ? String(shoe.harga_jual) : "" }));
                      }} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none">
                        <option value="" className="bg-[#14120f]">-- Pilih Barang --</option>
                        {outboundOptions.barang.map((b: any) => (
                          <option key={b.id} value={b.id} className="bg-[#14120f]">{b.name}</option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-400">Tujuan / Pelanggan</span>
                      <input required type="text" placeholder="Contoh: Pelanggan Umum atau Online Store" value={outboundForm.tujuan} onChange={e => setOutboundForm(p => ({ ...p, tujuan: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none" />
                    </label>

                    <div className="grid grid-cols-2 gap-4">
                      <label className="block">
                        <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-400">Jumlah</span>
                        <input required type="number" min="1" value={outboundForm.jumlah} onChange={e => setOutboundForm(p => ({ ...p, jumlah: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none" />
                      </label>

                      <label className="block">
                        <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-400">Harga Jual</span>
                        <input required type="number" value={outboundForm.harga_jual} onChange={e => setOutboundForm(p => ({ ...p, harga_jual: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none" />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <label className="block">
                        <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-400">Status</span>
                        <select value={outboundForm.status} onChange={e => setOutboundForm(p => ({ ...p, status: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none">
                          <option value="diproses" className="bg-[#14120f]">Diproses</option>
                          <option value="selesai" className="bg-[#14120f]">Selesai</option>
                          <option value="dibatalkan" className="bg-[#14120f]">Dibatalkan</option>
                        </select>
                      </label>

                      <label className="block">
                        <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-400">Tanggal Keluar</span>
                        <input type="date" value={outboundForm.tanggal_keluar} onChange={e => setOutboundForm(p => ({ ...p, tanggal_keluar: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none" />
                      </label>
                    </div>

                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-400">Keterangan</span>
                      <textarea value={outboundForm.keterangan} onChange={e => setOutboundForm(p => ({ ...p, keterangan: e.target.value }))} className="w-full border border-white/8 bg-white/[0.04] px-3 py-2 text-[14px] text-stone-100 outline-none h-16 resize-none" />
                    </label>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button type="button" onClick={() => setShowOutboundModal(false)} className="h-10 border border-white/8 bg-white/[0.03] px-4 text-[13px] text-stone-300 hover:bg-white/[0.06]">Batal</button>
                    <button type="submit" className="h-10 bg-[#d5642a] px-5 text-[13px] font-semibold text-white transition hover:bg-[#df7036]">Simpan</button>
                  </div>
                </form>
              </div>
            )}

            {/* Settings Add User Modal */}
            {showUserModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-xs">
                <form onSubmit={(e) => { e.preventDefault(); handleManageUser("create"); }} className="w-full max-w-md border border-white/10 bg-[#14120f] p-6 shadow-2xl space-y-4">
                  <h3 className="text-[20px] font-semibold text-stone-100">Tambah Pengguna Baru</h3>
                  <div className="space-y-3">
                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase text-stone-400">Nama Lengkap</span>
                      <input required type="text" value={userForm.name} onChange={e => setUserForm(p => ({ ...p, name: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none" />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase text-stone-400">Username / Email</span>
                      <input required type="email" value={userForm.email} onChange={e => setUserForm(p => ({ ...p, email: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none" />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase text-stone-400">Password</span>
                      <input required type="password" value={userForm.password} onChange={e => setUserForm(p => ({ ...p, password: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none" />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase text-stone-400">Peran</span>
                      <select value={userForm.role} onChange={e => setUserForm(p => ({ ...p, role: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none">
                        <option value="admin" className="bg-[#14120f]">Admin</option>
                        <option value="petugas_gudang" className="bg-[#14120f]">Petugas Gudang</option>
                        <option value="kasir" className="bg-[#14120f]">Kasir</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase text-stone-400">Telepon</span>
                      <input type="text" value={userForm.phone} onChange={e => setUserForm(p => ({ ...p, phone: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none" />
                    </label>
                  </div>
                  <div className="flex justify-end gap-3 pt-2">
                    <button type="button" onClick={() => setShowUserModal(false)} className="h-10 border border-white/8 bg-white/[0.03] px-4 text-[13px] text-stone-300">Batal</button>
                    <button type="submit" className="h-10 bg-[#d5642a] px-5 text-[13px] font-semibold text-white">Simpan</button>
                  </div>
                </form>
              </div>
            )}

            {/* Settings Add Category Modal */}
            {showCategoryModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-xs">
                <form onSubmit={(e) => { e.preventDefault(); handleManageCategory("create"); }} className="w-full max-w-md border border-white/10 bg-[#14120f] p-6 shadow-2xl space-y-4">
                  <h3 className="text-[20px] font-semibold text-stone-100">Tambah Kategori Baru</h3>
                  <div className="space-y-3">
                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase text-stone-400">Nama Kategori</span>
                      <input required type="text" value={categoryForm.name} onChange={e => setCategoryForm(p => ({ ...p, name: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none" />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase text-stone-400">Deskripsi</span>
                      <textarea value={categoryForm.description} onChange={e => setCategoryForm(p => ({ ...p, description: e.target.value }))} className="w-full border border-white/8 bg-white/[0.04] px-3 py-2 text-[14px] text-stone-100 outline-none h-20 resize-none" />
                    </label>
                  </div>
                  <div className="flex justify-end gap-3 pt-2">
                    <button type="button" onClick={() => setShowCategoryModal(false)} className="h-10 border border-white/8 bg-white/[0.03] px-4 text-[13px] text-stone-300">Batal</button>
                    <button type="submit" className="h-10 bg-[#d5642a] px-5 text-[13px] font-semibold text-white">Simpan</button>
                  </div>
                </form>
              </div>
            )}

            {/* Settings Add Supplier Modal */}
            {showSupplierModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-xs">
                <form onSubmit={(e) => { e.preventDefault(); handleManageSupplier("create"); }} className="w-full max-w-md border border-white/10 bg-[#14120f] p-6 shadow-2xl space-y-4">
                  <h3 className="text-[20px] font-semibold text-stone-100">Tambah Supplier Baru</h3>
                  <div className="space-y-3">
                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase text-stone-400">Nama Supplier</span>
                      <input required type="text" value={supplierForm.name} onChange={e => setSupplierForm(p => ({ ...p, name: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none" />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase text-stone-400">Kontak Person</span>
                      <input type="text" value={supplierForm.contact} onChange={e => setSupplierForm(p => ({ ...p, contact: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none" />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase text-stone-400">Telepon</span>
                      <input type="text" value={supplierForm.phone} onChange={e => setSupplierForm(p => ({ ...p, phone: e.target.value }))} className="h-10 w-full border border-white/8 bg-white/[0.04] px-3 text-[14px] text-stone-100 outline-none" />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold uppercase text-stone-400">Alamat</span>
                      <textarea value={supplierForm.address} onChange={e => setSupplierForm(p => ({ ...p, address: e.target.value }))} className="w-full border border-white/8 bg-white/[0.04] px-3 py-2 text-[14px] text-stone-100 outline-none h-16 resize-none" />
                    </label>
                  </div>
                  <div className="flex justify-end gap-3 pt-2">
                    <button type="button" onClick={() => setShowSupplierModal(false)} className="h-10 border border-white/8 bg-white/[0.03] px-4 text-[13px] text-stone-300">Batal</button>
                    <button type="submit" className="h-10 bg-[#d5642a] px-5 text-[13px] font-semibold text-white">Simpan</button>
                  </div>
                </form>
              </div>
            )}

            {notice ? <NoticeBar notice={notice} /> : null}
          </div>
        </div>
      </div>
    </main>
  );
}

export type Role = "admin" | "gudang" | "kasir";

export type MenuKey =
  | "dashboard"
  | "barang-masuk"
  | "barang-keluar"
  | "stok"
  | "laporan"
  | "pengaturan";

export type DemoAccount = {
  name: string;
  email: string;
  password: string;
  role: Role;
  label: string;
};

export type TransactionStatus = "Pending" | "Diterima" | "Ditolak" | "Diproses" | "Selesai" | "Dibatalkan";

export type InboundItem = {
  id: string;
  invoice: string;
  date: string;
  supplier: string;
  item: string;
  category: string;
  quantity: number;
  unitPrice: number;
  total: number;
  receiver: string;
  status: TransactionStatus;
};

export type OutboundItem = {
  id: string;
  reference: string;
  date: string;
  destination: string;
  item: string;
  category: string;
  quantity: number;
  sellingPrice: number;
  total: number;
  cashier: string;
  status: TransactionStatus;
};

export type StockItem = {
  id: string;
  sku: string;
  item: string;
  category: string;
  supplier: string;
  opening: number;
  inbound: number;
  outbound: number;
  closing: number;
  buyPrice: number;
  sellPrice: number;
  alert: boolean;
};

export type ReportRow = {
  date: string;
  invoice: string;
  supplier: string;
  item: string;
  quantity: number;
  unitPrice: number;
  total: number;
  status: TransactionStatus;
};

export const demoAccounts: DemoAccount[] = [
  { name: "Maita Saskia", email: "maita@sepatu.id", password: "maita123", role: "admin", label: "Admin" },
  { name: "Reza Mahendra", email: "reza@sepatu.id", password: "reza123", role: "gudang", label: "Gudang" },
  { name: "Siti Rahayu", email: "siti@sepatu.id", password: "siti123", role: "kasir", label: "Kasir" },
];

export const sidebarItems: Array<{ key: MenuKey; label: string; icon: string }> = [
  { key: "dashboard", label: "Dashboard", icon: "grid" },
  { key: "barang-masuk", label: "Barang Masuk", icon: "down" },
  { key: "barang-keluar", label: "Barang Keluar", icon: "up" },
  { key: "stok", label: "Stok", icon: "boxes" },
  { key: "laporan", label: "Laporan", icon: "chart" },
  { key: "pengaturan", label: "Pengaturan", icon: "gear" },
];

export const dashboardStats = [
  { label: "Nilai Barang Masuk", value: "Rp 82.320.000", caption: "Bulan Juli 2025", tone: "emerald", icon: "down" },
  { label: "Nilai Barang Keluar", value: "Rp 14.090.000", caption: "Bulan Juli 2025", tone: "orange", icon: "up" },
  { label: "Nilai Stok Saat Ini", value: "Rp 141.135.000", caption: "8 jenis produk", tone: "cyan", icon: "boxes" },
  { label: "Menunggu Konfirmasi", value: "2 transaksi", caption: "Perlu tindakan", tone: "amber", icon: "clock" },
];

export const dashboardInbound: InboundItem[] = [
  { id: "1", invoice: "INV/25/07/0080", date: "05 Jul 2025", supplier: "PT Adidas Distribusi", item: "Adidas Ultraboost 22", category: "Sneakers", quantity: 12, unitPrice: 1890000, total: 22680000, receiver: "-", status: "Pending" },
  { id: "2", invoice: "INV/25/07/0083", date: "05 Jul 2025", supplier: "PT Bata Nusantara", item: "Bata Power Athletic", category: "Formal", quantity: 42, unitPrice: 380000, total: 15960000, receiver: "Siti Rahayu", status: "Diterima" },
  { id: "3", invoice: "INV/25/07/0071", date: "04 Jul 2025", supplier: "PT Nike Indonesia", item: "Nike Air Max 90", category: "Sneakers", quantity: 18, unitPrice: 1450000, total: 26100000, receiver: "Reza Mahendra", status: "Diterima" },
  { id: "4", invoice: "INV/25/07/0074", date: "04 Jul 2025", supplier: "CV Sport Mas", item: "Eagle Spirit Pro", category: "Olahraga", quantity: 30, unitPrice: 320000, total: 9600000, receiver: "-", status: "Ditolak" },
  { id: "5", invoice: "INV/25/07/0062", date: "03 Jul 2025", supplier: "PT Bata Nusantara", item: "Bata Comfort Oxford", category: "Formal", quantity: 36, unitPrice: 445000, total: 16020000, receiver: "-", status: "Pending" },
  { id: "6", invoice: "INV/25/07/0063", date: "03 Jul 2025", supplier: "UD Sandal Jaya", item: "Havaianas Brasil", category: "Sandal", quantity: 60, unitPrice: 195000, total: 11700000, receiver: "Budi Santoso", status: "Diterima" },
  { id: "7", invoice: "INV/25/07/0067", date: "02 Jul 2025", supplier: "PT Lotus Kencana", item: "Loafers Classic", category: "Formal", quantity: 24, unitPrice: 520000, total: 12480000, receiver: "Maita Saskia", status: "Diterima" },
  { id: "8", invoice: "INV/25/07/0068", date: "02 Jul 2025", supplier: "PT Jawa Footwear", item: "Runner Swift", category: "Sneakers", quantity: 14, unitPrice: 875000, total: 12250000, receiver: "-", status: "Pending" },
];

export const dashboardOutbound: OutboundItem[] = [
  { id: "1", reference: "SO/25/07/0047", date: "06 Jul 2025", destination: "Online — Shopee", item: "Adidas Ultraboost 22", category: "Sneakers", quantity: 2, sellingPrice: 2750000, total: 5500000, cashier: "Siti Rahayu", status: "Diproses" },
  { id: "2", reference: "SO/25/07/0040", date: "05 Jul 2025", destination: "Toko Cabang Utara", item: "Puma Softride Enzo", category: "Sneakers", quantity: 6, sellingPrice: 920000, total: 5520000, cashier: "Reza Mahendra", status: "Selesai" },
  { id: "3", reference: "SO/25/07/0033", date: "04 Jul 2025", destination: "Online — Tokopedia", item: "Nike Air Max 90", category: "Sneakers", quantity: 1, sellingPrice: 2100000, total: 2100000, cashier: "Reza Mahendra", status: "Diproses" },
  { id: "4", reference: "SO/25/07/0034", date: "04 Jul 2025", destination: "Pelanggan Umum", item: "Eagle Spirit Pro", category: "Olahraga", quantity: 4, sellingPrice: 490000, total: 1960000, cashier: "Budi Santoso", status: "Dibatalkan" },
  { id: "5", reference: "SO/25/07/0025", date: "03 Jul 2025", destination: "Pelanggan Umum", item: "Havaianas Brasil", category: "Sandal", quantity: 3, sellingPrice: 310000, total: 930000, cashier: "Siti Rahayu", status: "Selesai" },
  { id: "6", reference: "SO/25/07/0018", date: "02 Jul 2025", destination: "Toko Cabang Selatan", item: "Bata Comfit Oxford", category: "Formal", quantity: 10, sellingPrice: 680000, total: 6800000, cashier: "Budi Santoso", status: "Diproses" },
];

export const stockItems: StockItem[] = [
  { id: "1", sku: "SKU-ADI-001", item: "Adidas Ultraboost 22", category: "Sneakers", supplier: "PT Adidas Distribusi", opening: 5, inbound: 12, outbound: 2, closing: 15, buyPrice: 1890000, sellPrice: 2750000, alert: false },
  { id: "2", sku: "SKU-ARD-001", item: "Ardiles Mars Running", category: "Sneakers", supplier: "PT Ardiles Indonesia", opening: 20, inbound: 48, outbound: 2, closing: 66, buyPrice: 285000, sellPrice: 420000, alert: false },
  { id: "3", sku: "SKU-BAT-001", item: "Bata Comfit Oxford", category: "Formal", supplier: "PT Bata Nusantara", opening: 15, inbound: 36, outbound: 10, closing: 41, buyPrice: 445000, sellPrice: 680000, alert: false },
  { id: "4", sku: "SKU-BAT-002", item: "Bata Power Athletic", category: "Formal", supplier: "PT Bata Nusantara", opening: 0, inbound: 42, outbound: 0, closing: 42, buyPrice: 380000, sellPrice: 570000, alert: false },
  { id: "5", sku: "SKU-EAG-001", item: "Eagle Spirit Pro", category: "Olahraga", supplier: "CV Sport Mas", opening: 12, inbound: 0, outbound: 4, closing: 8, buyPrice: 320000, sellPrice: 490000, alert: true },
  { id: "6", sku: "SKU-HAV-001", item: "Havaianas Brasil", category: "Sandal", supplier: "UD Sandal Jaya", opening: 5, inbound: 60, outbound: 3, closing: 62, buyPrice: 195000, sellPrice: 310000, alert: false },
  { id: "7", sku: "SKU-NIK-001", item: "Nike Air Max 90", category: "Sneakers", supplier: "PT Nike Indonesia", opening: 3, inbound: 18, outbound: 1, closing: 20, buyPrice: 1450000, sellPrice: 2100000, alert: false },
  { id: "8", sku: "SKU-LOT-001", item: "Loafers Classic", category: "Formal", supplier: "PT Lotus Kencana", opening: 8, inbound: 24, outbound: 6, closing: 26, buyPrice: 520000, sellPrice: 760000, alert: false },
];

export const reportRows: ReportRow[] = [
  { date: "01 Jul 2025", invoice: "INV/25/07/0041", supplier: "PT Ardiles Indonesia", item: "Ardiles Mars Running", quantity: 48, unitPrice: 285000, total: 13680000, status: "Diterima" },
  { date: "02 Jul 2025", invoice: "INV/25/07/0055", supplier: "CV Puma Distribusi", item: "Puma Softride Enzo", quantity: 24, unitPrice: 620000, total: 14880000, status: "Diterima" },
  { date: "03 Jul 2025", invoice: "INV/25/07/0062", supplier: "PT Bata Nusantara", item: "Bata Comfit Oxford", quantity: 36, unitPrice: 445000, total: 16020000, status: "Pending" },
  { date: "03 Jul 2025", invoice: "INV/25/07/0063", supplier: "UD Sandal Jaya", item: "Havaianas Brasil", quantity: 60, unitPrice: 195000, total: 11700000, status: "Diterima" },
  { date: "04 Jul 2025", invoice: "INV/25/07/0071", supplier: "PT Nike Indonesia", item: "Nike Air Max 90", quantity: 18, unitPrice: 1450000, total: 26100000, status: "Diterima" },
  { date: "04 Jul 2025", invoice: "INV/25/07/0074", supplier: "CV Sport Mas", item: "Eagle Spirit Pro", quantity: 30, unitPrice: 320000, total: 9600000, status: "Ditolak" },
  { date: "05 Jul 2025", invoice: "INV/25/07/0080", supplier: "PT Adidas Distribusi", item: "Adidas Ultraboost 22", quantity: 12, unitPrice: 1890000, total: 22680000, status: "Pending" },
  { date: "05 Jul 2025", invoice: "INV/25/07/0083", supplier: "PT Bata Nusantara", item: "Bata Power Athletic", quantity: 42, unitPrice: 380000, total: 15960000, status: "Diterima" },
];

export const settingsTabs = [
  { key: "profil", label: "Profil Pengguna", icon: "user" },
  { key: "toko", label: "Info Toko", icon: "store" },
  { key: "pengguna", label: "Manajemen Pengguna", icon: "shield" },
  { key: "kategori", label: "Kategori", icon: "tag" },
  { key: "supplier", label: "Supplier", icon: "truck" },
];

export const reportStats = [
  { label: "Total Penerimaan", value: "Rp 82.320.000", tone: "emerald", icon: "down" },
  { label: "Total Penjualan", value: "Rp 14.090.000", tone: "orange", icon: "up" },
  { label: "Harga Pokok Penjualan", value: "Rp 9.325.000", tone: "cyan", icon: "boxes" },
  { label: "Laba Kotor", value: "Rp 4.765.000", caption: "Surplus", tone: "emerald", icon: "chart" },
];

export const settingsProfile = {
  name: "Maita Saskia",
  role: "Administrator",
  email: "maita@sepatu.id",
  phone: "08123456789",
};

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

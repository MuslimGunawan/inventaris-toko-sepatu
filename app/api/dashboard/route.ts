import { NextResponse } from "next/server";
import { getConnection } from "@/lib/mysql";
import { formatCurrency } from "@/lib/inventory-data";

export async function GET() {
  const connection = await getConnection();

  try {
    // 1. Calculate Stats
    // Nilai Barang Masuk (diterima)
    const [inboundSumRows] = await connection.query(
      "SELECT SUM(total) AS total FROM BARANG_MASUK WHERE status = 'diterima'"
    );
    const inboundTotal = Number((inboundSumRows as any)[0]?.total ?? 0);

    // Nilai Barang Keluar (selesai)
    const [outboundSumRows] = await connection.query(
      "SELECT SUM(total) AS total FROM BARANG_KELUAR WHERE status = 'selesai'"
    );
    const outboundTotal = Number((outboundSumRows as any)[0]?.total ?? 0);

    // Nilai Stok Saat Ini
    const [stockSumRows] = await connection.query(
      "SELECT SUM(stok_saat_ini * harga) AS total FROM BARANG"
    );
    const stockTotal = Number((stockSumRows as any)[0]?.total ?? 0);

    // Count of Pending Inbound Transactions
    const [pendingCountRows] = await connection.query(
      "SELECT COUNT(*) AS count FROM BARANG_MASUK WHERE status = 'pending'"
    );
    const pendingCount = Number((pendingCountRows as any)[0]?.count ?? 0);

    // Count of unique product types
    const [productCountRows] = await connection.query(
      "SELECT COUNT(*) AS count FROM BARANG"
    );
    const productCount = Number((productCountRows as any)[0]?.count ?? 0);

    const stats = [
      { label: "Nilai Barang Masuk", value: formatCurrency(inboundTotal), caption: "Status Diterima", tone: "emerald", icon: "down" },
      { label: "Nilai Barang Keluar", value: formatCurrency(outboundTotal), caption: "Status Selesai", tone: "orange", icon: "up" },
      { label: "Nilai Stok Saat Ini", value: formatCurrency(stockTotal), caption: `${productCount} jenis produk`, tone: "cyan", icon: "boxes" },
      { label: "Menunggu Konfirmasi", value: `${pendingCount} transaksi`, caption: "Perlu tindakan", tone: "amber", icon: "clock" },
    ];

    // 2. Fetch Latest Inbound Transactions
    const [inboundRows] = await connection.query(
      `SELECT bm.id_masuk AS id, bm.tanggal_masuk, bm.status, bm.jumlah AS quantity, bm.harga_satuan AS unitPrice, bm.total,
              b.nama_sepatu AS item, s.nama_supplier AS supplier, p.nama_lengkap AS receiver, k.nama_kategori AS category
       FROM BARANG_MASUK bm
       LEFT JOIN BARANG b ON bm.id_barang = b.id_barang
       LEFT JOIN SUPPLIER s ON bm.id_supplier = s.id_supplier
       LEFT JOIN PENGGUNA p ON bm.id_pengguna = p.id_pengguna
       LEFT JOIN KATEGORI k ON b.id_kategori = k.id_kategori
       ORDER BY bm.dicatat_pada DESC, bm.id_masuk DESC LIMIT 5`
    );

    const latestInbound = (inboundRows as any[]).map((row) => ({
      id: String(row.id),
      invoice: `INV/25/07/${String(row.id).padStart(4, "0")}`,
      date: row.tanggal_masuk ? new Date(row.tanggal_masuk).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "-",
      supplier: row.supplier ?? "-",
      item: row.item ?? "Barang Dihapus",
      category: row.category ?? "-",
      quantity: Number(row.quantity),
      unitPrice: Number(row.unitPrice),
      total: Number(row.total),
      receiver: row.receiver ?? "-",
      status: row.status.charAt(0).toUpperCase() + row.status.slice(1),
    }));

    // 3. Fetch Latest Outbound Transactions
    const [outboundRows] = await connection.query(
      `SELECT bk.id_keluar AS id, bk.tanggal_keluar, bk.status, bk.jumlah AS quantity, bk.harga_jual AS sellingPrice, bk.total, bk.tujuan AS destination,
              b.nama_sepatu AS item, p.nama_lengkap AS cashier, k.nama_kategori AS category
       FROM BARANG_KELUAR bk
       LEFT JOIN BARANG b ON bk.id_barang = b.id_barang
       LEFT JOIN PENGGUNA p ON bk.id_pengguna = p.id_pengguna
       LEFT JOIN KATEGORI k ON b.id_kategori = k.id_kategori
       ORDER BY bk.dicatat_pada DESC, bk.id_keluar DESC LIMIT 5`
    );

    const latestOutbound = (outboundRows as any[]).map((row) => ({
      id: String(row.id),
      reference: `SO/25/07/${String(row.id).padStart(4, "0")}`,
      date: row.tanggal_keluar ? new Date(row.tanggal_keluar).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "-",
      destination: row.destination ?? "-",
      item: row.item ?? "Barang Dihapus",
      category: row.category ?? "-",
      quantity: Number(row.quantity),
      sellingPrice: Number(row.sellingPrice),
      total: Number(row.total),
      cashier: row.cashier ?? "-",
      status: row.status.charAt(0).toUpperCase() + row.status.slice(1),
    }));

    // 4. Fetch Critical Stock Items (Limit 1 for dashboard sidebar, or show all under-stock products)
    const [criticalRows] = await connection.query(
      `SELECT b.nama_sepatu AS item, b.stok_saat_ini AS closing, b.stok_minimum AS minimum
       FROM BARANG b
       WHERE b.stok_saat_ini <= b.stok_minimum
       ORDER BY b.stok_saat_ini ASC LIMIT 1`
    );

    const criticalStock = (criticalRows as any[]).length > 0 ? {
      item: (criticalRows as any)[0].item,
      minimum: Number((criticalRows as any)[0].minimum),
      closing: Number((criticalRows as any)[0].closing),
    } : null;

    return NextResponse.json({
      stats,
      latestInbound,
      latestOutbound,
      criticalStock,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    await connection.end();
  }
}

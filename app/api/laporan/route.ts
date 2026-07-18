import { NextResponse } from "next/server";
import { getConnection } from "@/lib/mysql";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const start = url.searchParams.get("start") || ""; // Format: e.g. "2025-07-01"
  const end = url.searchParams.get("end") || ""; // Format: e.g. "2025-07-31"
  const type = url.searchParams.get("type") || "masuk"; // masuk | keluar | stok | rugi

  const connection = await getConnection();

  try {
    // Determine date range filters
    let dateFilterMasuk = "";
    let dateFilterKeluar = "";
    const paramsMasuk: any[] = [];
    const paramsKeluar: any[] = [];

    if (start) {
      dateFilterMasuk += " AND bm.tanggal_masuk >= ?";
      dateFilterKeluar += " AND bk.tanggal_keluar >= ?";
      paramsMasuk.push(start);
      paramsKeluar.push(start);
    }
    if (end) {
      dateFilterMasuk += " AND bm.tanggal_masuk <= ?";
      dateFilterKeluar += " AND bk.tanggal_keluar <= ?";
      paramsMasuk.push(end);
      paramsKeluar.push(end);
    }

    // 1. Calculate stats dynamically based on date filters
    // Total Penerimaan (Diterima)
    const [nominalInRows] = await connection.query(
      `SELECT SUM(bm.total) AS total FROM BARANG_MASUK bm WHERE bm.status = 'diterima'${dateFilterMasuk}`,
      paramsMasuk
    );
    const nominalIn = Number((nominalInRows as any)[0]?.total ?? 0);

    // Total Penjualan (Selesai)
    const [nominalOutRows] = await connection.query(
      `SELECT SUM(bk.total) AS total FROM BARANG_KELUAR bk WHERE bk.status = 'selesai'${dateFilterKeluar}`,
      paramsKeluar
    );
    const nominalOut = Number((nominalOutRows as any)[0]?.total ?? 0);

    // Cost of Goods Sold (HPP) = SUM(bk.jumlah * b.harga) for completed outbound
    const [hppRows] = await connection.query(
      `SELECT SUM(bk.jumlah * b.harga) AS hpp
       FROM BARANG_KELUAR bk
       JOIN BARANG b ON bk.id_barang = b.id_barang
       WHERE bk.status = 'selesai'${dateFilterKeluar}`,
      paramsKeluar
    );
    const hppTotal = Number((hppRows as any)[0]?.hpp ?? 0);

    // Laba Kotor = nominalOut - hppTotal
    const profit = nominalOut - hppTotal;

    const stats = {
      nominalIn,
      nominalOut,
      hppTotal,
      profit,
    };

    // 2. Fetch specific tab rows
    let rows: any[] = [];
    if (type === "masuk") {
      const [dbRows] = await connection.query(
        `SELECT bm.id_masuk AS id, bm.tanggal_masuk, bm.status, bm.jumlah AS quantity, bm.harga_satuan AS unitPrice, bm.total,
                b.nama_sepatu AS item, s.nama_supplier AS supplier
         FROM BARANG_MASUK bm
         LEFT JOIN BARANG b ON bm.id_barang = b.id_barang
         LEFT JOIN SUPPLIER s ON bm.id_supplier = s.id_supplier
         WHERE 1=1${dateFilterMasuk}
         ORDER BY bm.tanggal_masuk DESC, bm.id_masuk DESC`,
        paramsMasuk
      );
      rows = (dbRows as any[]).map((row) => ({
        date: row.tanggal_masuk ? new Date(row.tanggal_masuk).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "-",
        invoice: `INV/25/07/${String(row.id).padStart(4, "0")}`,
        supplier: row.supplier ?? "-",
        item: row.item ?? "Barang Dihapus",
        quantity: Number(row.quantity),
        unitPrice: Number(row.unitPrice),
        total: Number(row.total),
        status: row.status.charAt(0).toUpperCase() + row.status.slice(1),
      }));
    } else if (type === "keluar") {
      const [dbRows] = await connection.query(
        `SELECT bk.id_keluar AS id, bk.tanggal_keluar, bk.status, bk.jumlah AS quantity, bk.harga_jual AS sellingPrice, bk.total, bk.tujuan AS destination,
                b.nama_sepatu AS item
         FROM BARANG_KELUAR bk
         LEFT JOIN BARANG b ON bk.id_barang = b.id_barang
         WHERE 1=1${dateFilterKeluar}
         ORDER BY bk.tanggal_keluar DESC, bk.id_keluar DESC`,
        paramsKeluar
      );
      rows = (dbRows as any[]).map((row) => ({
        date: row.tanggal_keluar ? new Date(row.tanggal_keluar).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "-",
        reference: `SO/25/07/${String(row.id).padStart(4, "0")}`,
        destination: row.destination ?? "-",
        item: row.item ?? "Barang Dihapus",
        quantity: Number(row.quantity),
        sellingPrice: Number(row.sellingPrice),
        total: Number(row.total),
        status: row.status.charAt(0).toUpperCase() + row.status.slice(1),
      }));
    } else if (type === "stok") {
      // Stock report
      const [dbRows] = await connection.query(
        `SELECT b.kode_barang AS sku, b.nama_sepatu AS item, k.nama_kategori AS category,
                b.stok_saat_ini AS closing, b.harga AS buyPrice, b.harga_jual AS sellPrice,
                (SELECT COALESCE(SUM(bm.jumlah), 0) FROM BARANG_MASUK bm WHERE bm.id_barang = b.id_barang AND bm.status = 'diterima'${dateFilterMasuk.replace(/bm\./g, "bm.")}) AS inbound,
                (SELECT COALESCE(SUM(bk.jumlah), 0) FROM BARANG_KELUAR bk WHERE bk.id_barang = b.id_barang AND bk.status = 'selesai'${dateFilterKeluar.replace(/bk\./g, "bk.")}) AS outbound
         FROM BARANG b
         LEFT JOIN KATEGORI k ON b.id_kategori = k.id_kategori`,
        [...paramsMasuk, ...paramsKeluar]
      );
      rows = (dbRows as any[]).map((row) => {
        const closing = Number(row.closing);
        const inbound = Number(row.inbound);
        const outbound = Number(row.outbound);
        const opening = closing - inbound + outbound;
        return {
          sku: row.sku ?? "-",
          item: row.item ?? "-",
          category: row.category ?? "-",
          opening,
          inbound,
          outbound,
          closing,
          buyPrice: Number(row.buyPrice),
          sellPrice: Number(row.sellPrice),
        };
      });
    }

    return NextResponse.json({
      stats,
      rows,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    await connection.end();
  }
}

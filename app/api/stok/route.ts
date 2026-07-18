import { NextResponse } from "next/server";
import { getConnection } from "@/lib/mysql";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim() || "";

  const connection = await getConnection();

  try {
    // 1. Calculate general stats
    const [nominalRows] = await connection.query("SELECT SUM(stok_saat_ini * harga) AS total FROM BARANG");
    const stockNominalTotal = Number((nominalRows as any)[0]?.total ?? 0);

    const [typesRows] = await connection.query("SELECT COUNT(*) AS count FROM BARANG");
    const stockTypesCount = Number((typesRows as any)[0]?.count ?? 0);

    const [amanRows] = await connection.query("SELECT COUNT(*) AS count FROM BARANG WHERE stok_saat_ini > stok_minimum");
    const stockAmanCount = Number((amanRows as any)[0]?.count ?? 0);

    const [kritisRows] = await connection.query("SELECT COUNT(*) AS count FROM BARANG WHERE stok_saat_ini <= stok_minimum");
    const stockKritisCount = Number((kritisRows as any)[0]?.count ?? 0);

    const stats = {
      stockNominalTotal,
      stockTypesCount,
      stockAmanCount,
      stockKritisCount,
    };

    // 2. Fetch stock items detail
    // We need to fetch: id_barang, kode_barang AS sku, nama_sepatu AS item, k.nama_kategori AS category, s.nama_supplier AS supplier,
    // stok_saat_ini AS closing, harga AS buyPrice, harga_jual AS sellPrice, stok_minimum AS minimum
    let query = `
      SELECT b.id_barang AS id, b.kode_barang AS sku, b.nama_sepatu AS item,
             k.nama_kategori AS category, s.nama_supplier AS supplier,
             b.stok_saat_ini AS closing, b.harga AS buyPrice, b.harga_jual AS sellPrice, b.stok_minimum AS minimum,
             (SELECT COALESCE(SUM(bm.jumlah), 0) FROM BARANG_MASUK bm WHERE bm.id_barang = b.id_barang AND bm.status = 'diterima') AS inbound,
             (SELECT COALESCE(SUM(bk.jumlah), 0) FROM BARANG_KELUAR bk WHERE bk.id_barang = b.id_barang AND bk.status = 'selesai') AS outbound
      FROM BARANG b
      LEFT JOIN KATEGORI k ON b.id_kategori = k.id_kategori
      LEFT JOIN SUPPLIER s ON b.id_supplier = s.id_supplier
    `;

    const params: any[] = [];
    if (search) {
      query += `
        WHERE b.kode_barang LIKE ? OR b.nama_sepatu LIKE ? OR k.nama_kategori LIKE ? OR s.nama_supplier LIKE ?
      `;
      const searchWildcard = `%${search}%`;
      params.push(searchWildcard, searchWildcard, searchWildcard, searchWildcard);
    }

    query += " ORDER BY b.kode_barang ASC";

    const [rows] = await connection.query(query, params);

    const stockItems = (rows as any[]).map((row) => {
      const closing = Number(row.closing);
      const inbound = Number(row.inbound);
      const outbound = Number(row.outbound);
      const opening = closing - inbound + outbound;
      const alert = closing <= Number(row.minimum);

      return {
        id: String(row.id),
        sku: row.sku ?? "-",
        item: row.item ?? "-",
        category: row.category ?? "-",
        supplier: row.supplier ?? "-",
        opening,
        inbound,
        outbound,
        closing,
        buyPrice: Number(row.buyPrice),
        sellPrice: Number(row.sellPrice),
        alert,
      };
    });

    return NextResponse.json({
      stats,
      stockItems,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    await connection.end();
  }
}

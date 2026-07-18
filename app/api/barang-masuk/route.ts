import { NextResponse } from "next/server";
import { getConnection } from "@/lib/mysql";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim() || "";

  const connection = await getConnection();

  try {
    // 1. Calculate Inbound Specific Stats
    const [diterimaCountRows] = await connection.query("SELECT COUNT(*) AS count FROM BARANG_MASUK WHERE status = 'diterima'");
    const diterimaCount = Number((diterimaCountRows as any)[0]?.count ?? 0);

    const [pendingCountRows] = await connection.query("SELECT COUNT(*) AS count FROM BARANG_MASUK WHERE status = 'pending'");
    const pendingCount = Number((pendingCountRows as any)[0]?.count ?? 0);

    const [nominalRows] = await connection.query("SELECT SUM(total) AS total FROM BARANG_MASUK WHERE status = 'diterima'");
    const nominalTotal = Number((nominalRows as any)[0]?.total ?? 0);

    const [quantityRows] = await connection.query("SELECT SUM(jumlah) AS qty FROM BARANG_MASUK WHERE status = 'diterima'");
    const quantityTotal = Number((quantityRows as any)[0]?.qty ?? 0);

    const stats = {
      diterimaCount,
      pendingCount,
      nominalTotal,
      quantityTotal,
    };

    // 2. Fetch list of options for the Add Modal
    const [barangRows] = await connection.query("SELECT id_barang AS id, nama_sepatu AS name, harga FROM BARANG ORDER BY nama_sepatu ASC");
    const [supplierRows] = await connection.query("SELECT id_supplier AS id, nama_supplier AS name FROM SUPPLIER ORDER BY nama_supplier ASC");

    // 3. Fetch Transactions list
    let query = `
      SELECT bm.id_masuk AS id, bm.tanggal_masuk, bm.status, bm.jumlah AS quantity, bm.harga_satuan AS unitPrice, bm.total,
             b.nama_sepatu AS item, s.nama_supplier AS supplier, p.nama_lengkap AS receiver, k.nama_kategori AS category
      FROM BARANG_MASUK bm
      LEFT JOIN BARANG b ON bm.id_barang = b.id_barang
      LEFT JOIN SUPPLIER s ON bm.id_supplier = s.id_supplier
      LEFT JOIN PENGGUNA p ON bm.id_pengguna = p.id_pengguna
      LEFT JOIN KATEGORI k ON b.id_kategori = k.id_kategori
    `;

    const params: any[] = [];
    if (search) {
      query += `
        WHERE b.nama_sepatu LIKE ? OR s.nama_supplier LIKE ? OR bm.status LIKE ? OR k.nama_kategori LIKE ?
      `;
      const searchWildcard = `%${search}%`;
      params.push(searchWildcard, searchWildcard, searchWildcard, searchWildcard);
    }

    query += " ORDER BY bm.tanggal_masuk DESC, bm.id_masuk DESC";

    const [rows] = await connection.query(query, params);

    const transactions = (rows as any[]).map((row) => ({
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

    return NextResponse.json({
      stats,
      transactions,
      options: {
        barang: barangRows,
        supplier: supplierRows,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    await connection.end();
  }
}

export async function POST(request: Request) {
  const connection = await getConnection();

  try {
    const body = await request.json();
    const { id_barang, id_supplier, jumlah, harga_satuan, status, keterangan, tanggal_masuk, userEmail } = body;

    // Lookup user ID from userEmail
    let id_pengguna: number | null = null;
    if (userEmail) {
      const [userRows] = await connection.execute("SELECT id_pengguna FROM PENGGUNA WHERE username = ? LIMIT 1", [userEmail]);
      if (Array.isArray(userRows) && userRows.length > 0) {
        id_pengguna = (userRows[0] as any).id_pengguna;
      }
    }

    const qty = Number(jumlah);
    const price = Number(harga_satuan);
    const total = qty * price;

    await connection.execute(
      `INSERT INTO BARANG_MASUK (id_barang, id_supplier, id_pengguna, jumlah, harga_satuan, total, status, keterangan, tanggal_masuk)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id_barang || null,
        id_supplier || null,
        id_pengguna,
        qty,
        price,
        total,
        status || "pending",
        keterangan || null,
        tanggal_masuk || new Date().toISOString().split("T")[0],
      ]
    );

    // If status is 'diterima', update the stock of the BARANG item
    if (status === "diterima" && id_barang) {
      await connection.execute(
        "UPDATE BARANG SET stok_saat_ini = stok_saat_ini + ? WHERE id_barang = ?",
        [qty, id_barang]
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    await connection.end();
  }
}

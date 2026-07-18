import { NextResponse } from "next/server";
import { getConnection } from "@/lib/mysql";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim() || "";

  const connection = await getConnection();

  try {
    // 1. Calculate Outbound Specific Stats
    const [selesaiCountRows] = await connection.query("SELECT COUNT(*) AS count FROM BARANG_KELUAR WHERE status = 'selesai'");
    const selesaiCount = Number((selesaiCountRows as any)[0]?.count ?? 0);

    const [prosesCountRows] = await connection.query("SELECT COUNT(*) AS count FROM BARANG_KELUAR WHERE status = 'diproses'");
    const prosesCount = Number((prosesCountRows as any)[0]?.count ?? 0);

    const [nominalRows] = await connection.query("SELECT SUM(total) AS total FROM BARANG_KELUAR WHERE status = 'selesai'");
    const nominalTotal = Number((nominalRows as any)[0]?.total ?? 0);

    const [quantityRows] = await connection.query("SELECT SUM(jumlah) AS qty FROM BARANG_KELUAR WHERE status = 'selesai'");
    const quantityTotal = Number((quantityRows as any)[0]?.qty ?? 0);

    const stats = {
      selesaiCount,
      prosesCount,
      nominalTotal,
      quantityTotal,
    };

    // 2. Fetch list of options for the Add Modal
    const [barangRows] = await connection.query("SELECT id_barang AS id, nama_sepatu AS name, harga_jual FROM BARANG ORDER BY nama_sepatu ASC");

    // 3. Fetch Transactions list
    let query = `
      SELECT bk.id_keluar AS id, bk.tanggal_keluar, bk.status, bk.jumlah AS quantity, bk.harga_jual AS sellingPrice, bk.total, bk.tujuan AS destination,
             b.nama_sepatu AS item, p.nama_lengkap AS cashier, k.nama_kategori AS category
      FROM BARANG_KELUAR bk
      LEFT JOIN BARANG b ON bk.id_barang = b.id_barang
      LEFT JOIN PENGGUNA p ON bk.id_pengguna = p.id_pengguna
      LEFT JOIN KATEGORI k ON b.id_kategori = k.id_kategori
    `;

    const params: any[] = [];
    if (search) {
      query += `
        WHERE b.nama_sepatu LIKE ? OR bk.tujuan LIKE ? OR bk.status LIKE ? OR k.nama_kategori LIKE ?
      `;
      const searchWildcard = `%${search}%`;
      params.push(searchWildcard, searchWildcard, searchWildcard, searchWildcard);
    }

    query += " ORDER BY bk.tanggal_keluar DESC, bk.id_keluar DESC";

    const [rows] = await connection.query(query, params);

    const transactions = (rows as any[]).map((row) => ({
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

    return NextResponse.json({
      stats,
      transactions,
      options: {
        barang: barangRows,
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
    const { id_barang, tujuan, jumlah, harga_jual, status, keterangan, tanggal_keluar, userEmail } = body;

    // Lookup user ID from userEmail
    let id_pengguna: number | null = null;
    if (userEmail) {
      const [userRows] = await connection.execute("SELECT id_pengguna FROM PENGGUNA WHERE username = ? LIMIT 1", [userEmail]);
      if (Array.isArray(userRows) && userRows.length > 0) {
        id_pengguna = (userRows[0] as any).id_pengguna;
      }
    }

    const qty = Number(jumlah);
    const price = Number(harga_jual);
    const total = qty * price;

    await connection.execute(
      `INSERT INTO BARANG_KELUAR (id_barang, tujuan, id_pengguna, jumlah, harga_jual, total, status, keterangan, tanggal_keluar)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id_barang || null,
        tujuan || null,
        id_pengguna,
        qty,
        price,
        total,
        status || "diproses",
        keterangan || null,
        tanggal_keluar || new Date().toISOString().split("T")[0],
      ]
    );

    // If status is 'selesai', decrease the stock of the BARANG item
    if (status === "selesai" && id_barang) {
      await connection.execute(
        "UPDATE BARANG SET stok_saat_ini = stok_saat_ini - ? WHERE id_barang = ?",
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

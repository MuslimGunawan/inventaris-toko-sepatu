import { NextResponse } from "next/server";
import { getConnection } from "@/lib/mysql";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const tab = url.searchParams.get("tab") || "toko";

  const connection = await getConnection();

  try {
    if (tab === "toko") {
      const [rows] = await connection.query("SELECT id_toko AS id, nama_toko AS name, alamat AS address, telepon AS phone, email FROM TOKO LIMIT 1");
      const toko = (rows as any[])[0] || { id: 1, name: "Sepatu Admin Panel", address: "", phone: "", email: "" };
      return NextResponse.json({ toko });
    }

    if (tab === "pengguna") {
      const [rows] = await connection.query("SELECT id_pengguna AS id, nama_lengkap AS name, username AS email, password, peran AS role, telepon AS phone FROM PENGGUNA ORDER BY id_pengguna ASC");
      return NextResponse.json({ users: rows });
    }

    if (tab === "kategori") {
      const [rows] = await connection.query("SELECT id_kategori AS id, nama_kategori AS name, deskripsi AS description FROM KATEGORI ORDER BY id_kategori ASC");
      return NextResponse.json({ categories: rows });
    }

    if (tab === "supplier") {
      const [rows] = await connection.query("SELECT id_supplier AS id, nama_supplier AS name, kontak AS contact, telepon AS phone, alamat AS address FROM SUPPLIER ORDER BY id_supplier ASC");
      return NextResponse.json({ suppliers: rows });
    }

    return NextResponse.json({ error: "Invalid tab" }, { status: 400 });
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
    const { tab, action, data } = body;

    if (tab === "profil") {
      const { email, name, phone, password } = data;
      if (password && password !== "••••••••") {
        await connection.execute(
          "UPDATE PENGGUNA SET nama_lengkap = ?, telepon = ?, password = ? WHERE username = ?",
          [name, phone, password, email]
        );
      } else {
        await connection.execute(
          "UPDATE PENGGUNA SET nama_lengkap = ?, telepon = ? WHERE username = ?",
          [name, phone, email]
        );
      }
      return NextResponse.json({ ok: true });
    }

    if (tab === "toko") {
      const { id, name, address, phone, email } = data;
      // Check if row exists
      const [check] = await connection.query("SELECT id_toko FROM TOKO LIMIT 1");
      if ((check as any[]).length > 0) {
        await connection.execute(
          "UPDATE TOKO SET nama_toko = ?, alamat = ?, telepon = ?, email = ? WHERE id_toko = ?",
          [name, address, phone, email, (check as any[])[0].id_toko]
        );
      } else {
        await connection.execute(
          "INSERT INTO TOKO (nama_toko, alamat, telepon, email) VALUES (?, ?, ?, ?)",
          [name, address, phone, email]
        );
      }
      return NextResponse.json({ ok: true });
    }

    if (tab === "pengguna") {
      if (action === "create") {
        const { name, email, password, role, phone } = data;
        await connection.execute(
          "INSERT INTO PENGGUNA (nama_lengkap, username, password, peran, telepon) VALUES (?, ?, ?, ?, ?)",
          [name, email, password, role, phone]
        );
      } else if (action === "delete") {
        await connection.execute("DELETE FROM PENGGUNA WHERE id_pengguna = ?", [data.id]);
      } else if (action === "update") {
        const { id, name, email, password, role, phone } = data;
        await connection.execute(
          "UPDATE PENGGUNA SET nama_lengkap = ?, username = ?, password = ?, peran = ?, telepon = ? WHERE id_pengguna = ?",
          [name, email, password, role, phone, id]
        );
      }
      return NextResponse.json({ ok: true });
    }

    if (tab === "kategori") {
      if (action === "create") {
        const { name, description } = data;
        await connection.execute(
          "INSERT INTO KATEGORI (nama_kategori, deskripsi) VALUES (?, ?)",
          [name, description]
        );
      } else if (action === "delete") {
        await connection.execute("DELETE FROM KATEGORI WHERE id_kategori = ?", [data.id]);
      } else if (action === "update") {
        const { id, name, description } = data;
        await connection.execute(
          "UPDATE KATEGORI SET nama_kategori = ?, deskripsi = ? WHERE id_kategori = ?",
          [name, description, id]
        );
      }
      return NextResponse.json({ ok: true });
    }

    if (tab === "supplier") {
      if (action === "create") {
        const { name, contact, phone, address } = data;
        await connection.execute(
          "INSERT INTO SUPPLIER (nama_supplier, kontak, telepon, alamat) VALUES (?, ?, ?, ?)",
          [name, contact, phone, address]
        );
      } else if (action === "delete") {
        await connection.execute("DELETE FROM SUPPLIER WHERE id_supplier = ?", [data.id]);
      } else if (action === "update") {
        const { id, name, contact, phone, address } = data;
        await connection.execute(
          "UPDATE SUPPLIER SET nama_supplier = ?, kontak = ?, telepon = ?, alamat = ? WHERE id_supplier = ?",
          [name, contact, phone, address, id]
        );
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Invalid action/tab" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    await connection.end();
  }
}

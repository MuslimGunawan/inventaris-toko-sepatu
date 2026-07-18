import { NextResponse } from "next/server";
import { demoAccounts } from "@/lib/inventory-data";
import { getConnection, hasDatabase } from "@/lib/mysql";

type LoginPayload = {
  email?: string;
  password?: string;
};

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => ({}))) as LoginPayload;
  const email = String(payload.email ?? "").trim().toLowerCase();
  const password = String(payload.password ?? "");

  if (!email || !password) {
    return NextResponse.json({ ok: false, message: "Email dan password wajib diisi" }, { status: 400 });
  }

  if (!hasDatabase()) {
    const account = demoAccounts.find((item) => item.email === email && item.password === password);
    if (!account) {
      return NextResponse.json({ ok: false, message: "Email atau password salah" }, { status: 401 });
    }

    return NextResponse.json({ ok: true, user: account });
  }

  const connection = await getConnection();

  try {
    const [rows] = await connection.execute(
      "SELECT nama_lengkap AS name, username AS email, password, peran AS role FROM PENGGUNA WHERE LOWER(username) = ? LIMIT 1",
      [email]
    );

    const firstRow = Array.isArray(rows) ? rows[0] as { name?: string; email?: string; password?: string; role?: string } | undefined : undefined;
    if (!firstRow || String(firstRow.password ?? "") !== password) {
      return NextResponse.json({ ok: false, message: "Email atau password salah" }, { status: 401 });
    }

    return NextResponse.json({
      ok: true,
      user: {
        name: String(firstRow.name ?? ""),
        email: String(firstRow.email ?? ""),
        password: String(firstRow.password ?? ""),
        role: String(firstRow.role ?? "admin"),
        label: String(firstRow.role ?? "admin") === "petugas_gudang" ? "Gudang" : String(firstRow.role ?? "admin") === "kasir" ? "Kasir" : "Admin",
      },
    });
  } catch {
    return NextResponse.json({ ok: false, message: "Gagal memproses login" }, { status: 500 });
  } finally {
    await connection.end();
  }
}

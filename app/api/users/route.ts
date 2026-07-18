import { NextResponse } from "next/server";
import { demoAccounts } from "@/lib/inventory-data";
import { getConnection, hasDatabase } from "@/lib/mysql";

export async function GET() {
  if (!hasDatabase()) {
    return NextResponse.json({ users: demoAccounts });
  }

  try {
    const connection = await getConnection();
    try {
      const [rows] = await connection.query(
        "SELECT nama_lengkap AS name, username AS email, password, peran AS role FROM PENGGUNA ORDER BY id_pengguna ASC"
      );

      const users = Array.isArray(rows)
        ? rows.map((row) => ({
            name: String((row as { name?: string }).name ?? ""),
            email: String((row as { email?: string }).email ?? ""),
            password: String((row as { password?: string }).password ?? ""),
            role: String((row as { role?: string }).role ?? "admin"),
            label: String((row as { role?: string }).role ?? "admin") === "petugas_gudang" ? "Gudang" : String((row as { role?: string }).role ?? "admin") === "kasir" ? "Kasir" : "Admin",
          }))
        : [];

      return NextResponse.json({ users });
    } catch (queryError: any) {
      console.error("Database query error in api/users:", queryError);
      return NextResponse.json({ users: demoAccounts });
    } finally {
      await connection.end();
    }
  } catch (connectionError: any) {
    console.error("Database connection error in api/users:", connectionError);
    return NextResponse.json({ users: demoAccounts });
  }
}

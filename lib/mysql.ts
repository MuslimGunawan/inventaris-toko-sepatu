import mysql from "mysql2/promise";

const databaseUrl = process.env.DATABASE_URL;

export function hasDatabase() {
  return Boolean(databaseUrl);
}

export async function getConnection() {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set");
  }

  return mysql.createConnection(databaseUrl);
}

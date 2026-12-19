import postgres from 'postgres';

// Eén verbinding per serverless-instantie, via de transactie-pooler van Supabase.
const g = globalThis as unknown as { __hwSql?: ReturnType<typeof postgres> };

export function db() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL ontbreekt');
  if (!g.__hwSql) {
    g.__hwSql = postgres(process.env.DATABASE_URL, { max: 3, prepare: false, idle_timeout: 20, connect_timeout: 10 });
  }
  return g.__hwSql;
}

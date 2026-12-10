import postgres from "postgres";

const url = new URL(process.env.POSTGRES_URL ?? "");
const isLocal = ["localhost", "127.0.0.1"].includes(url.hostname);
if (!isLocal) {
  throw new Error("Dev data can only be seeded on a local Supabase.");
}

const sql = postgres(url.href, { max: 1, onnotice: () => {} });
await sql.file("src/database/mock-data/auth-users.sql");
await sql.file("src/database/mock-data/auth-identities.sql");
await sql.file("src/database/mock-data/profiles.sql");
await sql.file("src/database/mock-data/question-comments.sql");
await sql.file("src/database/mock-data/question-comment-reactions.sql");
await sql.end();

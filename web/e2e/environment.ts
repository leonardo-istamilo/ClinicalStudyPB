// Ambiente exclusivo de QA: não aceita URL de aplicação nem banco de produção.
export const apiURL = "http://127.0.0.1:18080";
export const webURL = "http://127.0.0.1:4173";
const port = Number(process.env.E2E_DB_PORT ?? "55432");
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("E2E_DB_PORT deve ser uma porta TCP válida do PostgreSQL de QA.");
}
export const database = {
  host: "127.0.0.1",
  port,
  database: "clinicalstudypb_qa",
  user: process.env.E2E_DB_USER ?? "qa",
  password: process.env.E2E_DB_PASSWORD ?? "qa",
  connectionTimeoutMillis: 10_000,
};

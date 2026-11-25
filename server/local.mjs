import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { Readable } from "node:stream";
import { createApi } from "./api.mjs";
import { createHandler } from "./http.mjs";

const accounts = JSON.parse(await readFile(new URL("./accounts.json", import.meta.url), "utf8"));
const seed = JSON.parse(await readFile(new URL("./products.json", import.meta.url), "utf8"));
const data = new URL("../.data/", import.meta.url);
await mkdir(data, { recursive: true });

const database = new DatabaseSync(process.env.SOHOJ_DB || new URL("shop.sqlite", data));
database.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; CREATE TABLE IF NOT EXISTS app_migrations (id TEXT PRIMARY KEY)");
const migration = "0000_store";
if (!database.prepare("SELECT id FROM app_migrations WHERE id = ?").get(migration)) {
  const sql = await readFile(new URL("../drizzle/0000_store.sql", import.meta.url), "utf8");
  database.exec("BEGIN IMMEDIATE");
  try {
    if (!database.prepare("SELECT id FROM app_migrations WHERE id = ?").get(migration)) {
      database.exec(sql);
      database.prepare("INSERT INTO app_migrations (id) VALUES (?)").run(migration);
    }
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

// Keep the shared API on the same prepared-statement contract as the hosted database.
const db = {
  prepare(sql) {
    const statement = database.prepare(sql);
    return {
      bind(...parameters) {
        return {
          async first() { return statement.get(...parameters) ?? null; },
          async all() { return { results: statement.all(...parameters) }; },
          async run() { return statement.run(...parameters); }
        };
      }
    };
  }
};

const publicRoot = new URL("../public/", import.meta.url);
const handle = createHandler(createApi({ accounts, seed }), async path => {
  if (!/^\/(?:index\.html|app\.js|receipt\.js|styles\.css|assets\/[a-z0-9/_-]+\.[a-z0-9]+)$/i.test(path)) return null;
  try {
    return await readFile(new URL(path.slice(1), publicRoot));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
});

const port = Number(process.env.PORT || 4173);
const host = process.env.SOHOJ_HOST || "127.0.0.1";
const server = createServer(async (req, res) => {
  try {
    const protocol = process.env.SOHOJ_TRUST_PROXY === "1" && req.headers["x-forwarded-proto"] === "https" ? "https:" : "http:";
    const origin = protocol + "//" + (req.headers.host || host + ":" + port);
    const init = { method: req.method, headers: req.headers };
    if (req.method !== "GET" && req.method !== "HEAD") {
      init.body = Readable.toWeb(req);
      init.duplex = "half";
    }
    const response = await handle(new Request(origin + req.url, init), db);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(res);
    else res.end();
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.writeHead(500);
    res.end("The store is temporarily unavailable.");
  }
});
server.listen(port, host, () => console.log("Local http://" + host + ":" + server.address().port));

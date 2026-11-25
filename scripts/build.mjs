import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";

const root = new URL("../", import.meta.url);
const read = (path, encoding) => readFile(new URL(path, root), encoding);
const sections = await Promise.all(["catalog-meta", "api", "http"].map(async name => {
  const source = await read("server/" + name + ".mjs", "utf8");
  return source.replace(/^import .*;\r?\n/gm, "").replace(/^export (?=(?:async )?(?:const|function)\b)/gm, "");
}));

async function directoryAssets(path) {
  const entries = await readdir(new URL("public" + path, root), { withFileTypes: true });
  const nested = await Promise.all(entries.map(async entry => {
    const name = path + entry.name;
    return entry.isDirectory() ? directoryAssets(name + "/") : [[name, (await read("public" + name)).toString("base64")]];
  }));
  return nested.flat();
}

const assets = Object.fromEntries(await directoryAssets("/"));
const accounts = JSON.parse(await read("server/accounts.json", "utf8"));
const seed = JSON.parse(await read("server/products.json", "utf8"));
const worker = sections.join("\n\n") + [
  "\nconst assets = " + JSON.stringify(assets) + ";",
  "const api = createApi(" + JSON.stringify({ accounts, seed }) + ");",
  "const handler = createHandler(api, path => Object.hasOwn(assets, path) ? Uint8Array.from(atob(assets[path]), character => character.charCodeAt(0)) : null);",
  "export default { fetch(request, env) { return handler(request, env.DB); } };",
  ""
].join("\n");

const workerSize = gzipSync(worker).length;
if (workerSize > 3_000_000) throw new Error("Compressed worker exceeds 3 MB (" + workerSize + " bytes).");
await mkdir(new URL("dist/server/", root), { recursive: true });
await writeFile(new URL("dist/server/index.js", root), worker);
console.log("Built worker with " + Object.keys(assets).length + " assets, " + workerSize + " compressed bytes.");

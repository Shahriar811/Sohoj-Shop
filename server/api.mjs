import { categories, defaultSettings, paymentMethods, shipping } from "./catalog-meta.mjs";

const sessionSeconds = 60 * 60 * 24 * 7;
const assetPattern = /^\/assets\/[a-z0-9/_-]+\.(?:webp|avif|png|jpg|jpeg)$/i;
const uploadedImage = /^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/;
const requestIdPattern = /^[a-f0-9-]{36}$/i;
const encoder = new TextEncoder();

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function json(value, status = 200, headers = {}) {
  return Response.json(value, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

async function bodyOf(request) {
  if (!request.headers.get("Content-Type")?.startsWith("application/json")) {
    throw new ApiError(415, "Send the request as JSON.");
  }
  const raw = await request.text();
  if (raw.length > 1_700_000) throw new ApiError(413, "The request is too large.");
  try {
    const value = JSON.parse(raw);
    if (value && typeof value === "object" && !Array.isArray(value)) return value;
  } catch {
    // The validation response below also covers malformed JSON.
  }
  throw new ApiError(400, "Check the form and try again.");
}

function publicAccount({ password, ...account }) {
  return account;
}

function clean(value, max = 150) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function all(db, sql, ...parameters) {
  return db.prepare(sql).bind(...parameters).all().then(({ results }) => results);
}

function first(db, sql, ...parameters) {
  return db.prepare(sql).bind(...parameters).first();
}

function run(db, sql, ...parameters) {
  return db.prepare(sql).bind(...parameters).run();
}

async function tokenHash(token) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(token)));
  return Array.from(digest, byte => byte.toString(16).padStart(2, "0")).join("");
}

function cookie(request, value = "", age = 0) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return "sohoj_session=" + value + "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" + age + secure;
}

async function getSession(request, db, accounts) {
  const token = /(?:^|;\s*)sohoj_session=([a-f0-9]{64})(?:;|$)/.exec(request.headers.get("Cookie") || "")?.[1];
  if (!token) return {};
  const hash = await tokenHash(token);
  const session = await first(db, "SELECT account_id FROM sessions WHERE token = ? AND expires > ?", hash, Date.now());
  return { hash, account: session && accounts.find(item => item.id === session.account_id) };
}

async function getCatalog(db, seed, includeArchived = false) {
  const updates = await all(db, "SELECT id, data FROM products ORDER BY rowid");
  const merged = new Map(seed.map(item => [item.id, item]));
  for (const row of updates) merged.set(row.id, JSON.parse(row.data));
  return Array.from(merged.values()).filter(item => includeArchived || !item.archived)
    .map(item => ({ ...item, stockStatus: item.stockStatus || "in-stock" }));
}

async function getSettings(db) {
  const row = await first(db, "SELECT data FROM shop_settings WHERE id = 1");
  return row ? { ...defaultSettings, ...JSON.parse(row.data) } : defaultSettings;
}

function httpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function productInput(body, categoryIds, previous) {
  const name = clean(body.name, 130);
  const brand = clean(body.brand, 60);
  const description = clean(body.description, 1100);
  const category = clean(body.category, 30);
  const price = Math.round(Number(body.price) * 100) / 100;
  const source = clean(body.source, 500);
  const stockStatus = body.stockStatus ?? previous?.stockStatus ?? "in-stock";
  if (!["in-stock", "limited", "unavailable"].includes(stockStatus)) {
    throw new ApiError(400, "Choose a valid stock status.");
  }
  const incoming = Array.isArray(body.images) ? body.images : [];
  const images = [...new Set(incoming)];
  if (!name || !brand || !description || !categoryIds.has(category) || !(price > 0 && price <= 50_000_000)) {
    throw new ApiError(400, "Enter a name, brand, category, description and a valid price.");
  }
  const allowedImage = image => typeof image === "string" && (
    (image.length <= 160_000 && uploadedImage.test(image))
    || (image.length <= 1000 && (assetPattern.test(image) || httpsUrl(image)))
  );
  if (images.length < 1 || images.length > 8 || !images.every(allowedImage)) {
    throw new ApiError(400, "Add between one and eight valid product photos.");
  }
  if (source && !httpsUrl(source)) throw new ApiError(400, "Enter an HTTPS source URL.");
  return {
    id: previous?.id ?? crypto.randomUUID(), name, brand, category, price, description, images, source, stockStatus,
    imageSources: images.map(image => previous?.imageSources?.[previous.images.indexOf(image)] || (httpsUrl(image) ? image : "")),
    sourceLabel: source && source === previous?.source ? previous.sourceLabel || "" : "",
    priceNote: price === previous?.price ? previous.priceNote || "" : "",
    featured: Boolean(body.featured), archived: Boolean(body.archived)
  };
}

function settingsInput(body) {
  const facebook = clean(body.facebook, 500);
  const page = facebook && httpsUrl(facebook);
  const phone = clean(body.phone, 40).replace(/[\s()-]/g, "").replace(/^01(\d{9})$/, "+8801$1");
  const location = clean(body.location, 180);
  const latitude = clean(body.latitude, 30);
  const longitude = clean(body.longitude, 30);
  if (facebook && (!page || !["facebook.com", "m.facebook.com", "www.facebook.com", "fb.com", "www.fb.com"].includes(page.hostname))) {
    throw new ApiError(400, "Enter a Facebook page URL starting with https://.");
  }
  if (phone && !/^\+[1-9]\d{7,14}$/.test(phone)) {
    throw new ApiError(400, "Enter an international phone number or a Bangladesh mobile number.");
  }
  const coordinate = /^[+-]?\d{1,3}(?:\.\d+)?$/;
  if ((latitude || longitude) && (!coordinate.test(latitude) || !coordinate.test(longitude)
      || Math.abs(Number(latitude)) > 90 || Math.abs(Number(longitude)) > 180)) {
    throw new ApiError(400, "Enter both Google Maps coordinates in decimal degrees.");
  }
  return { facebook: page ? page.href : "", phone, location, latitude, longitude };
}

async function placeOrder(request, db, account, seed) {
  const input = await bodyOf(request);
  if (!requestIdPattern.test(input.requestId ?? "")) {
    throw new ApiError(400, "Refresh the checkout and try again.");
  }
  const existing = await first(db, "SELECT data FROM orders WHERE account_id = ? AND request_id = ?", account.id, input.requestId);
  if (existing) return json({ order: JSON.parse(existing.data) });
  const name = clean(input.name, 90);
  const phone = clean(input.phone, 35);
  const address = clean(input.address, 240);
  if (!name || !/^\+?[\d\s().-]{8,35}$/.test(phone) || address.length < 5 || !Object.hasOwn(paymentMethods, input.method)) {
    throw new ApiError(400, "Enter the recipient, phone, delivery address and a payment method.");
  }
  if (input.outcome === "decline") return json({ error: "The demo payment was declined. Your cart is ready to retry." }, 402);
  if (input.outcome !== "approve") throw new ApiError(400, "Choose a demo payment outcome.");
  if (!Array.isArray(input.items) || !input.items.length || input.items.length > 100) {
    throw new ApiError(400, "Add at least one item to your cart.");
  }
  const catalog = new Map((await getCatalog(db, seed)).map(item => [item.id, item]));
  const used = new Set();
  const items = input.items.map(item => {
    const { id, quantity, price } = item || {};
    const product = catalog.get(id);
    if (!product || used.has(id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      throw new ApiError(409, "An item changed or is unavailable. Review your cart and try again.");
    }
    used.add(id);
    if (product.stockStatus === "unavailable") {
      throw new ApiError(409, product.name + " is not available. Remove it from your cart to continue.");
    }
    if (Number(price) !== product.price) {
      throw new ApiError(409, "A price changed. Review your cart before checking out again.");
    }
    const category = categories.find(category => category.id === product.category);
    return { id, name: product.name, category: product.category, group: category.group, quantity, price: product.price };
  });
  const subtotal = items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0) / 100;
  const id = "SS-" + crypto.randomUUID().replaceAll("-", "").slice(0, 16).toUpperCase();
  const order = {
    id, createdAt: new Date().toISOString(), customer: publicAccount(account), delivery: { name, phone, address },
    method: input.method, status: "Confirmed", items, subtotal, shipping, total: subtotal + shipping
  };
  await run(db, "INSERT INTO orders (id, account_id, request_id, created_at, data) VALUES (?, ?, ?, ?, ?) ON CONFLICT(account_id, request_id) DO NOTHING", id, account.id, input.requestId, order.createdAt, JSON.stringify(order));
  const inserted = await first(db, "SELECT data FROM orders WHERE account_id = ? AND request_id = ?", account.id, input.requestId);
  return json({ order: JSON.parse(inserted.data) }, 201);
}

export function createApi({ accounts, seed }) {
  const categoryIds = new Set(categories.map(category => category.id));
  return async (request, db) => {
    const { pathname, origin } = new URL(request.url);
    const route = request.method + " " + pathname;
    try {
      if (!db) throw new ApiError(503, "The demo store database is unavailable.");
      if (request.method !== "GET" && request.headers.has("Origin") && request.headers.get("Origin") !== origin) {
        throw new ApiError(403, "Open the shop directly and try again.");
      }
      const { hash, account } = await getSession(request, db, accounts);

      switch (route) {
        case "GET /api/bootstrap": {
          const catalog = await getCatalog(db, seed);
          return json({
            user: account ? publicAccount(account) : null,
            categories: categories.map(category => {
              const products = catalog.filter(item => item.category === category.id);
              return { ...category, count: products.length, image: products[0]?.images[0] };
            }),
            settings: await getSettings(db),
            shipping
          });
        }
        case "GET /api/demo-accounts":
          return json({ accounts });
        case "GET /api/catalog":
          return json({ products: await getCatalog(db, seed) });
        case "POST /api/login": {
          const { email, password } = await bodyOf(request);
          const member = accounts.find(item => item.email === clean(email).toLowerCase() && item.password === password);
          if (!member) throw new ApiError(401, "That email and password do not match a demo account.");
          const token = crypto.randomUUID().replaceAll("-", "") + crypto.randomUUID().replaceAll("-", "");
          await run(db, "DELETE FROM sessions WHERE expires <= ? OR token = ?", Date.now(), hash ?? "");
          await run(db, "INSERT INTO sessions (token, account_id, expires) VALUES (?, ?, ?)", await tokenHash(token), member.id, Date.now() + sessionSeconds * 1000);
          return json({ user: publicAccount(member) }, 200, { "Set-Cookie": cookie(request, token, sessionSeconds) });
        }
        case "POST /api/logout":
          if (hash) await run(db, "DELETE FROM sessions WHERE token = ?", hash);
          return json({ ok: true }, 200, { "Set-Cookie": cookie(request) });
      }

      if (!account) throw new ApiError(401, "Sign in with a demo account to continue.");
      if (pathname.startsWith("/api/admin/") && account.role !== "admin") {
        throw new ApiError(403, "Sign in with the admin demo account to open this page.");
      }
      switch (route) {
        case "GET /api/orders": {
          const rows = await all(db, "SELECT data FROM orders WHERE account_id = ? ORDER BY created_at DESC", account.id);
          return json({ orders: rows.map(row => JSON.parse(row.data)) });
        }
        case "POST /api/orders":
          return await placeOrder(request, db, account, seed);
        case "GET /api/admin/orders": {
          const rows = await all(db, "SELECT data FROM orders ORDER BY created_at DESC");
          return json({ orders: rows.map(row => JSON.parse(row.data)) });
        }
        case "GET /api/admin/products":
          return json({ products: await getCatalog(db, seed, true) });
        case "PUT /api/admin/products": {
          const input = await bodyOf(request);
          const previous = input.id ? (await getCatalog(db, seed, true)).find(product => product.id === input.id) : null;
          if (input.id && !previous) throw new ApiError(404, "That product is no longer available.");
          const product = productInput(input, categoryIds, previous);
          await run(db, "INSERT INTO products (id, data) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data", product.id, JSON.stringify(product));
          return json({ product });
        }
        case "PUT /api/admin/settings": {
          const settings = settingsInput(await bodyOf(request));
          await run(db, "INSERT INTO shop_settings (id, data) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data", JSON.stringify(settings));
          return json({ settings });
        }
        default:
          throw new ApiError(404, "That page could not be found.");
      }
    } catch (error) {
      if (error instanceof ApiError) return json({ error: error.message }, error.status);
      console.error("Sohoj Shop API:", error);
      return json({ error: "The store could not finish your request. Try again." }, 500);
    }
  };
}

import { downloadReceipt } from "./receipt.js";

const icons = {
  bag: '<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  user: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  grid: '<rect x="3.5" y="3.5" width="6" height="6" rx="1"/><rect x="14.5" y="3.5" width="6" height="6" rx="1"/><rect x="3.5" y="14.5" width="6" height="6" rx="1"/><rect x="14.5" y="14.5" width="6" height="6" rx="1"/>',
  list: '<path d="M7 5h13M7 12h13M7 19h13M3.5 5h.1m-.1 7h.1m-.1 7h.1"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  pin: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  phoneCall: '<path d="M7 3H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-3l-5-2-2 2a12 12 0 0 1-7-7l2-2-2-5Z"/>',
  phone: '<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M11 18h2"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/>',
  headphones: '<path d="M4 13v-1a8 8 0 1 1 16 0v1"/><rect x="3" y="12" width="5" height="8" rx="2"/><rect x="16" y="12" width="5" height="8" rx="2"/>',
  laptop: '<rect x="5" y="4" width="14" height="12" rx="2"/><path d="m5 16-2 4h18l-2-4"/>',
  camera: '<path d="M3 7h5l2-3h4l2 3h5v13H3V7Z"/><circle cx="12" cy="13" r="3.5"/>',
  shoe: '<path d="M3 10c2 1 4 1 6-1l3 2 2 4 6 1a2 2 0 0 1 1 4H3v-10Z"/><path d="m10 13 3-1m-2 4 3-1"/>',
  shirt: '<path d="m8 3-5 3-1 5 4 2 2-2v10h8V11l2 2 4-2-1-5-5-3a4 4 0 0 1-8 0Z"/>',
  pants: '<path d="M6 3h12l2 18h-5l-3-12-3 12H4L6 3Z"/><path d="M6 7h12"/>',
  perfume: '<rect x="6" y="9" width="12" height="12" rx="3"/><path d="M9 9V4h6v5m-6 6h6"/>',
  watch: '<rect x="6" y="7" width="12" height="10" rx="4"/><path d="m9 7 1-5h4l1 5m-6 10 1 5h4l1-5m-3-7v2l2 1"/>',
  shield: '<path d="M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/>',
  receipt: '<path d="M5 3v18l3-2 4 2 4-2 3 2V3l-3 2-4-2-4 2-3-2Zm4 7h6m-6 4h6"/>',
  box: '<path d="m3 7 9-4 9 4v10l-9 4-9-4V7Zm0 0 9 4 9-4m-9 4v10M7.5 5l9 4"/>',
  sliders: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="white"/><circle cx="16" cy="12" r="2" fill="white"/><circle cx="10" cy="18" r="2" fill="white"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 3v4"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M5 16v5h14v-5"/>',
  chat: '<path d="M21 11a8 8 0 0 1-8 8H5l-2 2V11a9 9 0 1 1 18 0Z"/><path d="M8 11h8"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="2"/><path d="m3 17 6-5 4 4 3-3 5 4"/>',
  external: '<path d="M13 4h7v7m0-7-9 9m7 0v7H4V6h7"/>'
};
const icon = (name, size = 22) => '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (icons[name] || icons.box) + '</svg>';
const $ = selector => document.querySelector(selector);
const main = $("#main");
const dialog = $("#store-dialog");
const currency = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const money = value => "৳" + currency.format(value);
const dateTime = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });
const date = value => dateTime.format(new Date(value));
const paymentNames = { bkash: "bKash", nagad: "Nagad", card: "Card" };
const html = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const select = (a, b) => a === b ? " selected" : "";
const img = (src, alt = "", loading = "lazy") => src
  ? '<img src="' + html(src) + '" alt="' + html(alt) + '" loading="' + loading + '" decoding="async">'
  : '<span class="missing-photo" aria-hidden="true">' + icon("image", 28) + '</span>';

const state = {
  bootstrap: null, products: [], demo: null, orders: [], adminProducts: [], adminOrders: [],
  filters: { min: "", max: "", sort: "featured", page: 1, scope: "" },
  cart: {}, checkout: null, focus: null, routeVersion: 0
};
const user = () => state.bootstrap?.user;
const category = id => state.bootstrap?.categories.find(item => item.id === id);
const categoryName = id => category(id)?.name || "Products";
const productById = id => state.products.find(item => item.id === id);
const cartKey = () => "sohoj.cart." + user()?.id;
const cartCount = () => Object.values(state.cart).reduce((sum, n) => sum + n, 0);
const readCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey()) || "{}");
    return Object.fromEntries(Object.entries(saved).filter(([id, quantity]) => productById(id) && Number.isInteger(quantity) && quantity > 0 && quantity <= 20));
  } catch { return {}; }
};
const saveCart = () => {
  try { localStorage.setItem(cartKey(), JSON.stringify(state.cart)); } catch { /* private storage may be disabled */ }
};

async function request(path, method = "GET", data) {
  const init = { method };
  if (data !== undefined) {
    init.headers = { "Content-Type": "application/json" };
    init.body = JSON.stringify(data);
  }
  const response = await fetch("/api/" + path, init);
  const value = await response.json();
  if (!response.ok) throw new Error(value.error || "The store is temporarily unavailable.");
  return value;
}

let toastTimer;
function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("visible"), 3400);
}

function getRoute() {
  const [name = "", query] = location.hash.slice(1).split("?");
  return { name: name === "main" ? "" : name, query: new URLSearchParams(query) };
}
function shopLink(parameters = {}) {
  const query = new URLSearchParams(Object.entries(parameters).filter(([, value]) => value)).toString();
  return "#shop" + (query ? "?" + query : "");
}
function go(hash, { replace = false, resetScroll = true } = {}) {
  history[replace ? "replaceState" : "pushState"](null, "", hash);
  navigate(resetScroll);
}
function reviewAvailability() {
  const before = Object.keys(state.cart).length;
  state.cart = Object.fromEntries(Object.entries(state.cart).filter(([id]) => productById(id)));
  if (before !== Object.keys(state.cart).length) {
    saveCart();
    toast("Unavailable items were removed from your cart.");
  }
}

const logo = '<a class="wordmark" href="#" aria-label="Sohoj Shop home"><span class="logo-mark">' + icon("bag", 24) + '</span><span>sohoj<span class="logo-shop"> shop</span><span class="logo-dot">.</span></span></a>';
function renderHeader() {
  const route = getRoute();
  const links = [
    ["Home", "#", !route.name],
    ["Electronics", shopLink({ group: "electronics" }), route.query.get("group") === "electronics"],
    ["Lifestyle", shopLink({ group: "lifestyle" }), route.query.get("group") === "lifestyle"],
    ["Contact", "#contact", route.name === "contact"]
  ];
  $("#site-header").innerHTML =
    '<div class="top-line"><div class="wrap top-content"><span>' + icon("pin", 14) + ' Bangladesh</span><span class="top-right">BDT (৳)<span class="top-divider"></span><span>Demo store</span></span></div></div>' +
    '<header class="wrap header-main">' + logo +
    '<form class="header-search" id="site-search" role="search"><label class="sr-only" for="header-search">Search products</label><input id="header-search" name="q" type="search" placeholder="Search phones, sneakers, perfumes…" value="' + html(route.query.get("q")) + '"><button type="submit" aria-label="Search products">' + icon("search", 21) + '</button></form>' +
    '<div class="header-actions"><button class="header-action" aria-label="' + (user() ? "Your account" : "Sign in") + '" data-action="' + (user() ? "account" : "login") + '">' + icon("user", 23) + '<span><small>Account</small><strong>' + html(user()?.name.split(" ")[0] || "Sign in") + '</strong></span></button>' +
    '<button class="header-action cart-button" data-action="cart" aria-label="Cart, ' + cartCount() + ' items"><span class="cart-icon">' + icon("bag", 23) + '<span class="cart-count">' + cartCount() + '</span></span><span><small>Your</small><strong>Cart</strong></span></button></div></header>' +
    '<nav class="nav-band" aria-label="Main navigation"><div class="wrap nav-content"><div class="category-menu"><button id="category-toggle" type="button" data-action="categories" aria-expanded="false" aria-controls="category-links">' + icon("grid", 17) + ' All categories ' + icon("chevron", 15) + '</button><div id="category-links" hidden><a href="' + shopLink() + '">All products</a>' +
    (state.bootstrap?.categories || []).map(item => '<a href="' + shopLink({ category: item.id }) + '">' + icon(item.icon, 16) + html(item.name) + '</a>').join("") +
    '</div></div><div class="nav-links">' + links.map(([label, url, active]) => '<a href="' + url + '"' + (active ? ' aria-current="page"' : '') + '>' + label + '</a>').join("") + '</div>' +
    '<a class="nav-feature" href="' + (user()?.role === "admin" ? "#admin" : "#orders") + '">' + icon("receipt", 17) + (user()?.role === "admin" ? "Admin dashboard" : "My orders") + '</a></div></nav>';
}

function contactLinks(settings) {
  const links = [];
  if (settings.phone) {
    links.push({ icon: "phoneCall", label: settings.phone, url: "tel:" + settings.phone });
    links.push({ icon: "chat", label: "WhatsApp", url: "https://wa.me/" + settings.phone.replace(/\D/g, "") });
  }
  if (settings.facebook) links.push({ icon: "external", label: "Facebook", url: settings.facebook });
  if (settings.latitude && settings.longitude) {
    links.push({ icon: "pin", label: "Google Maps", url: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(settings.latitude + "," + settings.longitude) });
  }
  return links;
}

function renderFooter() {
  const links = contactLinks(state.bootstrap?.settings || {});
  $("#site-footer").innerHTML = '<footer class="site-footer"><div class="wrap foot-main"><div class="foot-brand">' + logo +
    '<p>Tech, style and everyday essentials.<br>Shop in Bangladeshi taka.</p></div>' +
    '<div><h2>Shop</h2><a href="' + shopLink({ group: "electronics" }) + '">Electronics</a><a href="' + shopLink({ group: "lifestyle" }) + '">Lifestyle</a><a href="#orders">My orders</a></div>' +
    '<div><h2>Get in touch</h2>' + (links.length ? links.map(link => '<a href="' + html(link.url) + '"' + (link.url.startsWith("https:") ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + html(link.label) + '</a>').join("") : '<a href="#contact">Contact</a>') + '</div>' +
    '<div><h2>Demo payments</h2><div class="pay-tags"><span>bKash</span><span>Nagad</span><span>Card</span></div><button class="text-btn" data-action="login">Demo accounts</button></div></div>' +
    '<div class="wrap foot-bottom"><span>© ' + new Date().getFullYear() + ' Sohoj Shop</span><span>Demo storefront</span></div></footer>';
}

function hero() {
  return '<section class="hero" aria-labelledby="hero-title"><div class="hero-copy">' +
    '<span class="eyebrow">THE TECH &amp; LIFESTYLE STORE</span><h1 id="hero-title">Everyday finds.<br><em>Better choices.</em></h1>' +
    '<p>From the latest tech to your next pair of sneakers. Find it all at Sohoj Shop.</p>' +
    '<div class="hero-actions"><a class="btn primary" href="' + shopLink() + '">Explore the shop</a><a class="btn hero-secondary" href="#collections">View categories</a></div></div>' +
    '<div class="hero-visual">' + img("/assets/hero.webp", "Smartphone and wireless headphones on a coral display", "eager") + '</div></section>';
}
function home() {
  const perks = [
    ["grid", "10 curated categories", "Electronics and lifestyle"],
    ["shield", "Demo checkout", "Try bKash, Nagad or card"],
    ["receipt", "Downloadable slips", "For every confirmed order"],
    ["bag", "Prices in taka", "All products listed in BDT"]
  ];
  const categories = state.bootstrap.categories;
  const featured = state.products.filter(item => item.featured).slice(0, 8);
  return '<div class="wrap home-wrap">' + hero() + '<div class="perks">' +
    perks.map(([symbol, title, copy]) => '<div class="perk"><div class="perk-icon">' + icon(symbol, 23) + '</div><div><strong>' + title + '</strong><span>' + copy + '</span></div></div>').join("") +
    '</div><section class="categories-section" id="collections" aria-labelledby="collections-title"><div class="section-head"><div><span class="eyebrow">FIND YOUR NEXT PICK</span><h2 id="collections-title">Shop by category</h2></div><a class="text-link" href="' + shopLink() + '">All products</a></div><div class="category-grid">' +
    categories.map(item => '<a class="category-tile type-' + item.group + '" href="' + shopLink({ category: item.id }) + '"><span class="category-image">' + (item.image ? img(item.image) : icon(item.icon, 34)) + '</span><strong>' + html(item.name) + '</strong><small>' + item.count + ' products</small></a>').join("") +
    '</div></section><section class="featured-section"><div class="section-head"><div><span class="eyebrow">THE SOHOJ SELECTION</span><h2>Featured products</h2></div><a class="text-link" href="' + shopLink() + '">Browse shop</a></div>' +
    (user() && featured.length ? '<div class="product-grid">' + featured.map(card).join("") + '</div>' : locked("Sign in to browse products", "Pick a demo account to see prices, product galleries and check out.")) + '</section></div>';
}

function locked(title, subtitle) {
  return '<div class="empty-state"><span class="empty-icon">' + icon("lock", 27) + '</span><h2>' + title + '</h2><p>' + subtitle + '</p><button class="btn primary" data-action="login">Sign in with a demo account</button></div>';
}

function card(p) {
  return '<article class="product-card"><a class="product-image" href="#product?id=' + encodeURIComponent(p.id) + '">' + img(p.images[0], p.name) + '</a>' +
    '<div class="product-body"><span class="card-type">' + html(categoryName(p.category)) + '</span><h3><a href="#product?id=' + encodeURIComponent(p.id) + '">' + html(p.name) + '</a></h3><div class="product-price"><strong>' + money(p.price) +
    '</strong><button class="square add-button" data-action="add" data-id="' + html(p.id) + '" aria-label="Add ' + html(p.name) + ' to cart">' + icon("plus", 21) + '</button></div></div></article>';
}

function storePage(query) {
  const cat = category(query.get("category"));
  const group = query.get("group");
  const keywords = (query.get("q") || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const title = cat?.name || (group === "electronics" ? "Electronics" : group === "lifestyle" ? "Lifestyle" : keywords.length ? "Search results" : "All products");
  const intro = '<div class="page-title"><a class="breadcrumb" href="#">Home</a><h1>' + html(title) + '</h1>' + (keywords.length ? '<p>Results for “' + html(query.get("q")) + '”</p>' : '') + '</div>';
  if (!user()) return '<div class="wrap inner-page">' + intro + locked("Sign in to browse the catalog", "Use one of the 10 demo shopper accounts to see products and prices.") + '</div>';
  const filter = state.filters;
  const invalid = filter.min !== "" && filter.max !== "" && +filter.min > +filter.max;
  const products = invalid ? [] : state.products.filter(p => {
    const itemCategory = category(p.category);
    const haystack = [p.name, p.brand, p.description, itemCategory?.name].join(" ").toLowerCase();
    return (!cat || p.category === cat.id) && (!group || itemCategory?.group === group)
      && keywords.every(term => haystack.includes(term))
      && (filter.min === "" || p.price >= Number(filter.min))
      && (filter.max === "" || p.price <= Number(filter.max));
  });
  if (filter.sort === "price-up") products.sort((a, b) => a.price - b.price);
  else if (filter.sort === "price-down") products.sort((a, b) => b.price - a.price);
  else if (filter.sort === "name-up") products.sort((a, b) => a.name.localeCompare(b.name));
  else if (filter.sort === "name-down") products.sort((a, b) => b.name.localeCompare(a.name));
  else products.sort((a, b) => Number(b.featured) - Number(a.featured));
  const perPage = 16;
  const pages = Math.max(1, Math.ceil(products.length / perPage));
  const page = Math.min(filter.page, pages);
  const options = [["featured", "Featured"], ["name-up", "Name A–Z"], ["name-down", "Name Z–A"], ["price-up", "Price low to high"], ["price-down", "Price high to low"]];
  const categoryLinks = state.bootstrap.categories.filter(item => !group || item.group === group);
  return '<div class="wrap inner-page">' + intro + '<div class="catalog-layout"><aside class="filters" aria-label="Product filters"><div class="filters-head">' + icon("sliders", 20) + '<strong>Filters</strong></div>' +
    '<div class="filter-group"><h2>Category</h2><a class="filter-cat' + (!cat ? ' active' : '') + '" href="' + shopLink({ group, q: query.get("q") }) + '">All categories</a>' +
    categoryLinks.map(item => '<a class="filter-cat' + (item.id === cat?.id ? ' active' : '') + '" href="' + shopLink({ group, category: item.id, q: query.get("q") }) + '">' + html(item.name) + '<span>' + item.count + '</span></a>').join("") +
    '</div><form class="filter-group" id="price-filter"><h2>Price range (৳)</h2><div class="range"><label>Min<input type="number" min="0" step="0.01" name="min" value="' + html(filter.min) + '" placeholder="0"></label><label>Max<input type="number" min="0" step="0.01" name="max" value="' + html(filter.max) + '" placeholder="Any"></label></div>' +
    (invalid ? '<p class="form-error">Use a maximum above the minimum.</p>' : '') + '<div class="range-actions"><button class="btn secondary" type="submit">Apply</button><button type="button" class="text-btn" data-action="reset-range">Reset</button></div></form></aside>' +
    '<section aria-label="Products"><div class="catalog-tools"><p>' + products.length + ' product' + (products.length === 1 ? '' : 's') + '</p><label class="sort-label">Sort by <select id="sort-products">' +
    options.map(([value, label]) => '<option value="' + value + '"' + select(value, filter.sort) + '>' + label + '</option>').join("") + '</select></label></div>' +
    (products.length ? '<div class="product-grid">' + products.slice((page - 1) * perPage, page * perPage).map(card).join("") + '</div>' : '<div class="empty-state"><span class="empty-icon">' + icon("search", 27) + '</span><h2>No matching products</h2><p>Try a different search term or price range.</p></div>') +
    (pages > 1 ? '<div class="pagination" aria-label="Pages">' + Array.from({ length: pages }, (_, index) => '<button data-action="page" data-page="' + (index + 1) + '" class="square ' + (page === index + 1 ? 'current' : '') + '"' + (page === index + 1 ? ' aria-current="page"' : '') + '>' + (index + 1) + '</button>').join("") + '</div>' : '') +
    '</section></div></div>';
}

function productPage(id) {
  const p = productById(id);
  if (!user()) return '<div class="wrap inner-page">' + locked("Sign in to view this product", "Choose a demo shopper account to see product details.") + '</div>';
  if (!p) return '<div class="wrap inner-page"><div class="empty-state"><h1>Product unavailable</h1><a class="btn primary" href="#shop">Browse products</a></div></div>';
  return '<div class="wrap inner-page"><div class="page-title compact"><a class="breadcrumb" href="' + shopLink({ category: p.category }) + '">Shop / ' + html(categoryName(p.category)) + '</a></div>' +
    '<div class="product-detail"><div><div class="detail-image" id="detail-image">' + img(p.images[0], p.name + " photo 1", "eager") + '</div>' +
    '<div class="thumbs" aria-label="Product photos">' + p.images.map((src, index) => '<button type="button" class="thumb" aria-label="View photo ' + (index + 1) + '" aria-pressed="' + (index === 0) + '" data-action="photo" data-id="' + html(p.id) + '" data-index="' + index + '">' + img(src) + '</button>').join("") + '</div></div>' +
    '<div class="detail-copy"><span class="eyebrow">' + html(categoryName(p.category)) + '</span><h1>' + html(p.name) + '</h1><p class="detail-brand">' + html(p.brand) + '</p><strong class="detail-price">' + money(p.price) + '</strong>' +
    '<p class="detail-description">' + html(p.description) + '</p><div class="detail-buy"><button class="btn primary" data-action="add" data-id="' + html(p.id) + '">' + icon("bag", 19) + ' Add to cart</button><button class="btn secondary" data-action="buy" data-id="' + html(p.id) + '">Buy now</button></div>' +
    (p.source ? '<p class="source-note">' + html(p.priceNote || "Demo price based on the linked listing.") + ' <a href="' + html(p.source) + '" target="_blank" rel="noopener noreferrer">' + html(p.sourceLabel || "View source") + '</a></p>' : '') +
    (p.imageSources?.some(Boolean) ? '<details class="source-note photo-sources"><summary>Photo sources</summary>' + p.imageSources.map((url, i) => url ? '<a href="' + html(url) + '" target="_blank" rel="noopener noreferrer">Photo ' + (i + 1) + '</a>' : '').join(' · ') + '</details>' : '') + '</div></div></div>';
}


function contactPage() {
  const links = contactLinks(state.bootstrap.settings);
  return '<div class="wrap inner-page"><div class="page-title"><a class="breadcrumb" href="#">Home</a><h1>Contact</h1></div>' +
    (links.length ? '<div class="contact-grid">' + links.map(link => '<a class="contact-card" href="' + html(link.url) + '"' + (link.url.startsWith("https:") ? ' target="_blank" rel="noopener noreferrer"' : '') + '><span class="empty-icon">' + icon(link.icon, 24) + '</span><strong>' + html(link.label) + '</strong></a>').join("") + '</div>' :
    '<div class="empty-state"><span class="empty-icon">' + icon("chat", 27) + '</span><h2>Contact details are coming soon</h2><p>Facebook, phone, WhatsApp and location will appear here once configured.</p></div>') + '</div>';
}

function cartLines() {
  return Object.entries(state.cart).flatMap(([id, quantity]) => {
    const product = productById(id);
    return product ? [{ product, quantity }] : [];
  });
}

function cartSubtotal(lines) {
  return lines.reduce((sum, { product, quantity }) => sum + Math.round(product.price * 100) * quantity, 0) / 100;
}

function cartPage() {
  if (!user()) return '<div class="wrap inner-page"><div class="page-title"><h1>Your cart</h1></div>' + locked("Sign in to use your cart", "Your cart is saved on this device for each demo account.") + '</div>';
  const lines = cartLines();
  return '<div class="wrap inner-page"><div class="page-title"><a class="breadcrumb" href="#shop">Shop</a><h1>Your cart</h1></div>' +
    (!lines.length ? '<div class="empty-state"><span class="empty-icon">' + icon("bag", 28) + '</span><h2>Your cart is empty</h2><a href="#shop" class="btn primary">Browse products</a></div>' :
    '<div class="split-layout"><div class="panel">' + lines.map(({ product: p, quantity }) => '<article class="cart-line"><a class="cart-photo" href="#product?id=' + encodeURIComponent(p.id) + '">' + img(p.images[0], p.name) + '</a><div><h2><a href="#product?id=' + encodeURIComponent(p.id) + '">' + html(p.name) + '</a></h2><p>' + money(p.price) + ' each</p><button class="text-btn" data-action="remove" data-id="' + html(p.id) + '">Remove</button></div><div class="qty"><button type="button" class="square" data-action="qty" data-delta="-1" data-id="' + html(p.id) + '" aria-label="Decrease quantity">' + icon("minus", 15) + '</button><span>' + quantity + '</span><button type="button" class="square" data-action="qty" data-delta="1" data-id="' + html(p.id) + '" aria-label="Increase quantity"' + (quantity >= 20 ? ' disabled' : '') + '>' + icon("plus", 15) + '</button></div><strong class="line-total">' + money(Math.round(p.price * 100) * quantity / 100) + '</strong></article>').join("") +
    '</div>' + summary(lines, '<a class="btn primary full" href="#checkout">Go to checkout</a>') + '</div>') + '</div>';
}

function summary(lines, extra = "") {
  const subtotal = cartSubtotal(lines);
  const shipping = state.bootstrap.shipping;
  return '<aside class="panel order-summary"><h2>Order summary</h2><dl><div><dt>Subtotal</dt><dd>' + money(subtotal) + '</dd></div><div><dt>Delivery</dt><dd>' + (shipping ? money(shipping) : 'Free (demo)') + '</dd></div><div class="total"><dt>Total</dt><dd>' + money(subtotal + shipping) + '</dd></div></dl>' + extra + '</aside>';
}

function checkoutPage() {
  if (!user() || !cartLines().length) return cartPage();
  if (!state.checkout) state.checkout = { requestId: crypto.randomUUID(), name: user().name, phone: user().phone, address: "", method: "bkash" };
  const details = state.checkout;
  return '<div class="wrap inner-page"><div class="page-title"><a class="breadcrumb" href="#cart">Cart</a><h1>Checkout</h1></div><div class="split-layout">' +
    '<form class="panel form-panel" id="checkout-form"><h2>Delivery details</h2><p class="muted">Use sample details to place a demo order.</p><div class="form-grid"><label>Recipient<input name="name" autocomplete="off" required maxlength="90" value="' + html(details.name) + '"></label><label>Phone<input name="phone" type="tel" autocomplete="off" required maxlength="35" value="' + html(details.phone) + '"></label></div><label>Delivery address<textarea name="address" minlength="5" maxlength="240" rows="3" required placeholder="Use a sample address, e.g. 10 Demo Road, Dhaka">' + html(details.address) + '</textarea></label>' +
    '<fieldset class="payment-options"><legend>Payment method</legend>' + Object.entries(paymentNames).map(([key, label]) => '<label class="radio-tile"><input type="radio" name="method" value="' + key + '"' + (key === details.method ? ' checked' : '') + '><span>' + label + '</span></label>').join("") + '</fieldset><p class="notice">' + icon("shield", 19) + ' Simulated payment. No payment details are required.</p><p id="checkout-error" class="form-error" role="alert" hidden></p><div class="form-actions"><button class="btn primary" name="outcome" value="approve">Place demo order</button><button class="btn secondary" name="outcome" value="decline">Simulate decline</button></div></form>' + summary(cartLines()) + '</div></div>';
}

function ordersRows(orders, admin = false) {
  if (!orders.length) return '<div class="empty-state"><span class="empty-icon">' + icon("receipt", 27) + '</span><h2>No orders yet</h2><p>' + (admin ? 'Confirmed demo orders will appear here.' : 'Your confirmed demo orders will appear here.') + '</p>' + (admin ? '' : '<a class="btn primary" href="#shop">Shop products</a>') + '</div>';
  return '<div class="table-scroll panel"><table><thead><tr><th>Order</th>' + (admin ? '<th>Customer</th>' : '') + '<th>Placed (Dhaka)</th><th>Total</th><th>Status</th><th>Slip</th></tr></thead><tbody>' +
    orders.map(order => '<tr><td><button class="text-btn order-id" data-action="' + (admin ? "admin-order" : "view-order") + '" data-id="' + html(order.id) + '">' + html(order.id) + '</button></td>' +
    (admin ? '<td><strong>' + html(order.customer.name) + '</strong><small>' + html(order.customer.email) + '</small></td>' : '') +
    '<td>' + html(date(order.createdAt)) + '</td><td>' + money(order.total) + '</td><td><span class="status">' + html(order.status) + '</span></td><td><button class="btn small secondary" data-action="' + (admin ? "admin-slip" : "slip") + '" data-id="' + html(order.id) + '">' + icon("download", 17) + ' PDF</button></td></tr>').join("") + '</tbody></table></div>';
}

function orderDetail(order) {
  return '<div class="receipt-meta"><p><strong>' + html(order.id) + '</strong><br>' + html(date(order.createdAt)) + '</p><p>' + html(order.delivery.name) + '<br>' + html(order.delivery.phone) + '<br>' + html(order.delivery.address) + '</p></div>' +
    '<div class="receipt-lines">' + order.items.map(item => '<div><span>' + item.quantity + ' × ' + html(item.name) + '</span><strong>' + money(Math.round(item.price * 100) * item.quantity / 100) + '</strong></div>').join("") + '</div>' +
    '<div class="receipt-meta"><p>Payment · ' + html(paymentNames[order.method]) + ' demo</p><p><strong>' + money(order.total) + '</strong></p></div>';
}

function ordersPage() {
  return '<div class="wrap inner-page"><div class="page-title"><a class="breadcrumb" href="#">Home</a><h1>My orders</h1></div>' +
    (user() ? ordersRows(state.orders) : locked("Sign in to see your orders", "Order history and PDF slips are available in your account.")) + '</div>';
}

function completePage(id) {
  const order = state.orders.find(item => item.id === id);
  if (!order) return ordersPage();
  return '<div class="wrap inner-page"><div class="panel confirmation"><span class="empty-icon green">' + icon("check", 32) + '</span><h1>Order confirmed</h1><p>Your demo payment was approved.</p><div class="confirmation-order">' + orderDetail(order) + '</div><div class="form-actions centered"><button class="btn primary" data-action="slip" data-id="' + html(order.id) + '">' + icon("download", 19) + ' Download order slip</button><a class="btn secondary" href="#orders">My orders</a></div></div></div>';
}

function adminPage(query) {
  if (!user()) return '<div class="wrap inner-page">' + locked("Sign in to open the dashboard", "Choose the admin demo account.") + '</div>';
  if (user().role !== "admin") return '<div class="wrap inner-page"><div class="empty-state"><span class="empty-icon">' + icon("lock") + '</span><h1>Admin access</h1><p>Switch to the admin demo account to continue.</p><button class="btn primary" data-action="login">Switch account</button></div></div>';
  const tab = query.get("tab") || "orders";
  const tabs = [["orders", "Orders"], ["products", "Products"], ["settings", "Contact settings"]];
  const matchingOrders = state.adminOrders;
  const hadOrders = matchingOrders.length > 0;
  const counts = new Map();
  for (const { items } of matchingOrders) {
    for (const item of items) {
      const summary = counts.get(item.id) || { name: item.name, qty: 0 };
      summary.qty += item.quantity;
      counts.set(item.id, summary);
    }
  }
  const leaders = [...counts.values()].sort((a, b) => b.qty - a.qty || a.name.localeCompare(b.name)).slice(0, 5);
  const dashboard = () => '<div class="metrics">' +
    [['Confirmed orders', matchingOrders.length], ['Units ordered', [...counts.values()].reduce((n, x) => n + x.qty, 0)], ['Demo order total', money(matchingOrders.reduce((n, x) => n + Math.round(x.total * 100), 0) / 100)]].map(([key, value]) => '<div class="panel metric"><span>' + key + '</span><strong>' + value + '</strong></div>').join("") + '</div>' +
    (hadOrders ? '<section class="panel ranking"><h2>Most ordered products</h2><ol>' + leaders.map(item => '<li><span>' + html(item.name) + '</span><strong>' + item.qty + ' sold</strong></li>').join("") + '</ol></section>' : '') + '<h2 class="admin-subtitle">Order history</h2>' + ordersRows(matchingOrders, true);
  const inventory = () => '<div class="inventory-actions"><label>Find a product<input type="search" id="inventory-search" placeholder="Search by name, brand or category"></label><button class="btn primary" data-action="edit-product">' + icon("plus", 19) + ' Add product</button></div>' +
    '<div class="table-scroll panel"><table id="inventory"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Visibility</th><th>Action</th></tr></thead><tbody>' + state.adminProducts.map(p =>
      '<tr data-search="' + html([p.name, p.brand, categoryName(p.category)].join(" ").toLowerCase()) + '"><td><div class="inventory-name">' + img(p.images[0]) + '<strong>' + html(p.name) + '</strong></div></td><td>' + html(categoryName(p.category)) + '</td><td>' + money(p.price) + '</td><td>' + (p.archived ? 'Archived' : 'Visible') + '</td><td><button class="btn secondary small" data-action="edit-product" data-id="' + html(p.id) + '">Edit</button></td></tr>').join("") + '</tbody></table></div>';
  const settings = state.bootstrap.settings;
  const contactSettings = () => '<form class="panel form-panel settings-form" id="settings-form"><h2>Store contact details</h2><p class="muted">Save the channels you want shoppers to see.</p><label>Facebook URL<input name="facebook" type="url" placeholder="https://www.facebook.com/your-page" value="' + html(settings.facebook) + '"></label><label>Phone and WhatsApp<input name="phone" type="tel" placeholder="+880…" value="' + html(settings.phone) + '"></label><div class="form-grid"><label>Google Maps latitude<input name="latitude" inputmode="decimal" placeholder="Decimal degrees" value="' + html(settings.latitude) + '"></label><label>Google Maps longitude<input name="longitude" inputmode="decimal" placeholder="Decimal degrees" value="' + html(settings.longitude) + '"></label></div><p class="form-error" role="alert" hidden></p><button class="btn primary">Save contact details</button></form>';
  return '<div class="wrap inner-page"><div class="page-title"><a class="breadcrumb" href="#">Home</a><h1>Admin dashboard</h1></div><nav class="admin-tabs" aria-label="Admin dashboard">' +
    tabs.map(([key, label]) => '<a href="#admin?tab=' + key + '"' + (key === tab ? ' aria-current="page"' : '') + '>' + label + '</a>').join("") + '</nav>' +
    (tab === "products" ? inventory() : tab === "settings" ? contactSettings() : dashboard()) + '</div>';
}

function openDialog(title, content, { wide = false } = {}) {
  if (!dialog.open) {
    state.focus = document.activeElement;
    dialog.showModal();
  }
  dialog.classList.toggle("wide", wide);
  dialog.innerHTML = '<div class="dialog-head"><h2 id="dialog-title">' + title + '</h2><button type="button" class="square" data-action="close" aria-label="Close">' + icon("close", 22) + '</button></div>' + content;
  dialog.querySelector("input, button")?.focus();
}
dialog.addEventListener("close", () => state.focus?.focus());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });

async function loginDialog() {
  openDialog("Sign in to Sohoj Shop", '<p class="muted">Loading demo accounts…</p>');
  try {
    state.demo ??= (await request("demo-accounts")).accounts;
    if (!dialog.open || dialog.querySelector("#dialog-title")?.textContent !== "Sign in to Sohoj Shop") return;
    openDialog("Sign in to Sohoj Shop", '<form id="login-form" class="dialog-form"><p class="muted">Select a demo account to fill in its credentials.</p><label>Demo accounts<select id="demo-select"><option value="">Choose an account</option>' +
      state.demo.map(account => '<option value="' + html(account.id) + '">' + html(account.name) + (account.role === "admin" ? " · Admin" : "") + '</option>').join("") + '</select></label><label>Email<input name="email" type="email" autocomplete="username" required></label><label>Password<input name="password" type="password" autocomplete="current-password" required></label><p class="form-error" role="alert" hidden></p><button class="btn primary full">Sign in</button></form>');
    $("#demo-select").focus();
  } catch (error) {
    if (dialog.open) openDialog("Sign in to Sohoj Shop", '<p class="form-error">' + html(error.message) + '</p>');
  }
}

function accountDialog() {
  const account = user();
  if (!account) return loginDialog();
  openDialog("Your account", '<div class="account-profile"><span class="empty-icon">' + icon("user", 25) + '</span><div><strong>' + html(account.name) + '</strong><br><span>' + html(account.email) + '</span><br><span>' + html(account.phone) + '</span></div></div><div class="account-links">' +
    (account.role === "admin" ? '<a class="btn primary" href="#admin" data-action="close">Admin dashboard</a>' : '<a class="btn primary" href="#orders" data-action="close">My orders</a>') +
    '<button class="btn secondary" data-action="login">Switch account</button><button class="text-btn" data-action="logout">Sign out</button></div>');
}

let productPhotos = [];
function renderProductPhotos() {
  const container = $("#admin-photos");
  container.innerHTML = productPhotos.map((src, i) => '<div class="admin-photo">' + img(src, "Photo " + (i + 1)) + '<button class="square" type="button" data-action="remove-photo" data-index="' + i + '" aria-label="Remove photo ' + (i + 1) + '">' + icon("close", 14) + '</button></div>').join("");
}

function editProduct(id) {
  const p = state.adminProducts.find(item => item.id === id);
  productPhotos = [...(p?.images || [])];
  openDialog(p ? "Edit product" : "Add product", '<form id="product-form" class="dialog-form" data-id="' + html(p?.id) + '"><div class="form-grid"><label>Product name<input name="name" required maxlength="130" value="' + html(p?.name) + '"></label><label>Brand<input name="brand" required maxlength="60" value="' + html(p?.brand) + '"></label><label>Category<select name="category" required><option value="">Choose a category</option>' +
    state.bootstrap.categories.map(cat => '<option value="' + html(cat.id) + '"' + select(cat.id, p?.category) + '>' + html(cat.name) + '</option>').join("") + '</select></label><label>Price (৳)<input name="price" type="number" min=".01" max="50000000" step=".01" required value="' + html(p?.price) + '"></label></div><label>Description<textarea name="description" rows="3" maxlength="1100" required>' + html(p?.description) + '</textarea></label><label>Reference URL (optional)<input name="source" type="url" value="' + html(p?.source) + '"></label>' +
    '<label>Upload product photos<input type="file" id="photo-upload" accept="image/jpeg,image/png,image/webp,image/avif" multiple></label><div id="admin-photos" class="admin-photos"></div><div class="photo-url"><label>Or add an HTTPS photo URL<input id="photo-url" type="url" placeholder="https://"></label><button class="btn secondary small" type="button" data-action="add-photo-url">Add photo</button></div><div class="check-row"><label><input name="featured" type="checkbox"' + (p?.featured ? ' checked' : '') + '> Featured</label><label><input name="archived" type="checkbox"' + (p?.archived ? ' checked' : '') + '> Archived</label></div><p class="form-error" role="alert" hidden></p><button class="btn primary">Save product</button></form>', { wide: true });
  renderProductPhotos();
}

async function resizePhoto(file) {
  if (!/^image\/(?:jpeg|png|webp|avif)$/.test(file.type) || file.size > 12_000_000) throw new Error("Choose a supported image under 12 MB.");
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 720 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d", { alpha: false });
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [.81, .62, .45, .28]) {
      const result = canvas.toDataURL("image/webp", quality);
      if (result.startsWith("data:image/webp;") && result.length <= 160000) return result;
    }
    throw new Error("This image is too large. Choose a smaller image.");
  } finally { bitmap.close(); }
}



function showError(form, message) {
  const output = form.querySelector(".form-error");
  output.textContent = message;
  output.hidden = false;
}

async function refreshAccount() {
  state.bootstrap = await request("bootstrap");
  if (user()) {
    state.products = (await request("catalog")).products;
    state.cart = readCart();
  } else {
    state.products = [];
    state.cart = {};
  }
  state.checkout = null;
  renderFooter();
}

function renderPage() {
  const { name, query } = getRoute();
  const pages = {
    shop: () => storePage(query),
    product: () => productPage(query.get("id")),
    contact: contactPage, cart: cartPage, checkout: checkoutPage, orders: ordersPage,
    complete: () => completePage(query.get("id")),
    admin: () => adminPage(query)
  };
  main.innerHTML = (pages[name] || home)();
}

async function navigate(resetScroll = true) {
  if (!state.bootstrap) return;
  const active = ++state.routeVersion;
  const { name, query } = getRoute();
  const scope = query.toString();
  if (name === "shop" && state.filters.scope !== scope) {
    state.filters = { min: "", max: "", sort: state.filters.sort, page: 1, scope };
  }
  renderHeader();
  if (resetScroll && name !== "collections" && location.hash !== "#main") window.scrollTo(0, 0);
  const needsOrders = user() && (name === "orders" || name === "complete");
  const adminTab = query.get("tab") || "orders";
  const adminRequest = name === "admin" && user()?.role === "admin" && ["products", "orders"].includes(adminTab) ? adminTab : null;
  try {
    if (needsOrders || adminRequest) {
      main.innerHTML = '<div class="wrap initial-load" role="status">Loading ' + (adminRequest === "products" ? "products" : "orders") + '…</div>';
      const result = await request(adminRequest ? "admin/" + adminRequest : "orders");
      if (active !== state.routeVersion) return;
      if (adminRequest === "products") state.adminProducts = result.products;
      else if (adminRequest === "orders") state.adminOrders = result.orders;
      else state.orders = result.orders;
    }
    renderPage();
    if (name === "collections") $("#collections")?.scrollIntoView();
    if (location.hash === "#main") main.focus();
  } catch (error) {
    if (active === state.routeVersion) main.innerHTML = '<div class="wrap inner-page"><div class="empty-state"><h1>Could not load this page</h1><p>' + html(error.message) + '</p><button class="btn primary" data-action="retry">Try again</button></div></div>';
  }
}

function updateCart(id, delta) {
  if (!productById(id)) return false;
  const quantity = (state.cart[id] || 0) + delta;
  if (quantity > 20) {
    toast("The demo limit is 20 units per product.");
    return false;
  }
  if (quantity > 0) state.cart[id] = quantity;
  else delete state.cart[id];
  state.checkout = null;
  saveCart();
  // Updating the badge leaves keyboard focus on the add or quantity button.
  const cart = $(".cart-button");
  if (cart) {
    const count = cartCount();
    cart.setAttribute("aria-label", "Cart, " + count + " items");
    cart.querySelector(".cart-count").textContent = count;
  }
  return true;
}

const actions = {
  login: loginDialog,
  close: () => dialog.close(),
  account: accountDialog,
  cart: () => go("#cart"),
  categories: button => {
    const menu = $("#category-links");
    menu.hidden = !menu.hidden;
    button.setAttribute("aria-expanded", String(!menu.hidden));
  },
  add: button => {
    if (updateCart(button.dataset.id, 1)) toast("Added to your cart.");
  },
  buy: button => {
    if (updateCart(button.dataset.id, 1)) go("#checkout");
  },
  qty: button => {
    if (!updateCart(button.dataset.id, Number(button.dataset.delta))) return;
    renderPage();
    [...main.querySelectorAll('button[data-action="qty"]')].find(candidate =>
      candidate.dataset.id === button.dataset.id && candidate.dataset.delta === button.dataset.delta && !candidate.disabled)?.focus();
  },
  remove: button => {
    updateCart(button.dataset.id, -(state.cart[button.dataset.id] || 0));
    renderPage();
    toast("Removed from your cart.");
  },
  photo: button => {
    const p = productById(button.dataset.id);
    const index = Number(button.dataset.index);
    $("#detail-image").innerHTML = img(p.images[index], p.name + " photo " + (index + 1), "eager");
    document.querySelector('[data-action="photo"][aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-pressed", "true");
  },
  page: button => {
    state.filters.page = Number(button.dataset.page);
    renderPage();
    $(".catalog-tools").scrollIntoView();
  },
  "reset-range": () => {
    Object.assign(state.filters, { min: "", max: "", page: 1 });
    renderPage();
  },
  retry: () => state.bootstrap ? navigate() : initialize(),
  logout: async () => {
    await request("logout", "POST");
    dialog.close();
    await refreshAccount();
    go("#");
    toast("Signed out.");
  },
  "edit-product": button => editProduct(button.dataset.id),
  "remove-photo": button => {
    productPhotos.splice(Number(button.dataset.index), 1);
    renderProductPhotos();
  },
  "add-photo-url": () => {
    const input = $("#photo-url");
    const error = input.form.querySelector(".form-error");
    error.hidden = true;
    try {
      const url = new URL(input.value);
      if (url.protocol !== "https:" || url.username || url.password || url.href.length > 1000) throw new Error("Enter a valid HTTPS photo URL.");
      if (productPhotos.length >= 8) throw new Error("You can add up to eight photos.");
      if (!productPhotos.includes(url.href)) productPhotos.push(url.href);
      input.value = "";
      renderProductPhotos();
    } catch (err) {
      showError(input.form, err instanceof TypeError ? "Enter a valid HTTPS photo URL." : err.message);
    }
  },
  "view-order": button => viewOrder(button.dataset.id, false),
  "admin-order": button => viewOrder(button.dataset.id, true),
  slip: button => saveSlip(button.dataset.id, false),
  "admin-slip": button => saveSlip(button.dataset.id, true)
};

function findOrder(id, admin) {
  return (admin ? state.adminOrders : state.orders).find(order => order.id === id);
}
function viewOrder(id, admin) {
  const order = findOrder(id, admin);
  if (!order) return;
  openDialog("Order details", (admin ? '<p class="muted">Account · ' + html(order.customer.name) + ' (' + html(order.customer.email) + ')</p>' : '') +
    orderDetail(order) + '<button class="btn primary" data-action="' + (admin ? "admin-slip" : "slip") + '" data-id="' + html(id) + '">' + icon("download", 18) + ' Download order slip</button>', { wide: true });
}
async function saveSlip(id, admin) {
  const order = findOrder(id, admin);
  if (order) await downloadReceipt(order, money, date, paymentNames[order.method]);
}

document.addEventListener("click", async event => {
  const button = event.target.closest("[data-action]");
  const menu = $("#category-links");
  if (menu && !menu.hidden && !event.target.closest(".category-menu")) {
    menu.hidden = true;
    $("#category-toggle").setAttribute("aria-expanded", "false");
  }
  if (!button) return;
  const runAction = actions[button.dataset.action];
  if (!runAction) return;
  try { await runAction(button); } catch (error) { toast(error.message); }
});

document.addEventListener("keyup", event => {
  const menu = $("#category-links");
  if (event.key === "Escape" && menu && !menu.hidden) {
    menu.hidden = true;
    $("#category-toggle").setAttribute("aria-expanded", "false");
    $("#category-toggle").focus();
  }
});

document.addEventListener("change", async event => {
  if (event.target.id === "sort-products") {
    state.filters.sort = event.target.value;
    state.filters.page = 1;
    renderPage();
    $("#sort-products").focus();
  }
  if (event.target.id === "demo-select") {
    const selected = state.demo.find(account => account.id === event.target.value);
    const form = event.target.form;
    form.elements.email.value = selected?.email || "";
    form.elements.password.value = selected?.password || "";
  }
  if (event.target.id === "photo-upload") {
    const form = event.target.form;
    const save = form.querySelector('button:not([type])');
    const files = Array.from(event.target.files);
    save.disabled = true;
    form.querySelector(".form-error").hidden = true;
    try {
      if (files.length + productPhotos.length > 8) throw new Error("You can add up to eight photos.");
      for (const file of files) {
        const src = await resizePhoto(file);
        if (!dialog.open || $("#product-form") !== form) return;
        if (!productPhotos.includes(src) && productPhotos.length < 8) productPhotos.push(src);
      }
    } catch (error) {
      showError(form, error.message);
    } finally {
      if (dialog.open && $("#product-form") === form) {
        renderProductPhotos();
        event.target.value = "";
        save.disabled = false;
      }
    }
  }
});

document.addEventListener("input", event => {
  if (event.target.id === "inventory-search") {
    const term = event.target.value.trim().toLowerCase();
    for (const row of document.querySelectorAll("#inventory tbody tr")) row.hidden = !row.dataset.search.includes(term);
  }
});

document.addEventListener("submit", async event => {
  const form = event.target;
  const data = Object.fromEntries(new FormData(form));
  event.preventDefault();
  if (form.id === "site-search") {
    go(shopLink({ q: data.q.trim() }));
    return;
  }
  if (form.id === "price-filter") {
    Object.assign(state.filters, { min: data.min, max: data.max, page: 1 });
    renderPage();
    $("#price-filter input")?.focus();
    return;
  }
  const output = form.querySelector(".form-error");
  if (output) output.hidden = true;
  const buttons = [...form.querySelectorAll('button:not([type]), button[type="submit"]')];
  for (const button of buttons) button.disabled = true;
  try {
    if (form.id === "login-form") {
      const result = await request("login", "POST", { email: data.email, password: data.password });
      dialog.close();
      await refreshAccount();
      toast("Signed in as " + result.user.name + ".");
      const route = getRoute();
      if (result.user.role === "admin" && !["shop", "product", "admin"].includes(route.name)) go("#admin");
      else if (route.name === "admin" && result.user.role !== "admin") go("#shop");
      else navigate(false);
    }
    if (form.id === "checkout-form") {
      Object.assign(state.checkout, data);
      try {
        const result = await request("orders", "POST", { ...state.checkout, outcome: event.submitter?.value || "approve",
          items: cartLines().map(({ product, quantity }) => ({ id: product.id, price: product.price, quantity })) });
        state.cart = {};
        saveCart();
        state.checkout = null;
        go("#complete?id=" + encodeURIComponent(result.order.id), { replace: true });
      } catch (error) {
        if (error.message.includes("changed")) {
          state.products = (await request("catalog")).products;
          reviewAvailability();
          renderHeader();
        }
        throw error;
      }
    }
    if (form.id === "product-form") {
      const result = await request("admin/products", "PUT", {
        ...data, id: form.dataset.id, images: productPhotos, featured: Boolean(data.featured), archived: Boolean(data.archived)
      });
      dialog.close();
      await refreshAccount();
      await navigate(false);
      toast(result.product.name + " saved.");
    }
    if (form.id === "settings-form") {
      const result = await request("admin/settings", "PUT", data);
      state.bootstrap.settings = result.settings;
      renderFooter();
      renderPage();
      toast("Contact details saved.");
    }
  } catch (error) {
    if (output && form.isConnected) showError(form, error.message);
    else toast(error.message);
  } finally {
    for (const button of buttons) button.disabled = false;
  }
});

async function initialize() {
  try {
    await refreshAccount();
    await navigate();
  } catch (error) {
    main.innerHTML = '<div class="wrap inner-page"><div class="empty-state"><h1>Sohoj Shop is unavailable</h1><p>' + html(error.message) + '</p><button class="btn primary" data-action="retry">Try again</button></div></div>';
  }
}

window.addEventListener("hashchange", () => navigate());
initialize();


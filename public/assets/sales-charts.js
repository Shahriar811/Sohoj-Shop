const colors = ["#c44532", "#287a78", "#b77918", "#5e5ca8", "#9d4c77", "#43783b", "#38769c", "#984d2f", "#736449", "#775b91", "#4a6675"];
const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" });
const monthName = key => monthFormat.format(new Date(key + "-01T00:00:00Z"));

export function monthlySeries(months, from = "", to = "") {
  if (!months.length) return [];
  const known = new Map(months.map(month => [month.key, month]));
  const start = from ? from.slice(0, 7) : months[0].key;
  const end = to ? to.slice(0, 7) : months.at(-1).key;
  const cursor = new Date(start + "-01T00:00:00Z");
  const series = [];
  while (cursor.toISOString().slice(0, 7) <= end) {
    const key = cursor.toISOString().slice(0, 7);
    series.push(known.get(key) || { key, label: key, units: 0, revenueCents: 0, orders: 0 });
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  return series;
}

function shortLabel(context, label, width) {
  if (context.measureText(label).width <= width) return label;
  const chars = Array.from(label);
  while (chars.length && context.measureText(chars.join("") + "…").width > width) chars.pop();
  return chars.join("") + "…";
}

function describe(item, total) {
  return item.label + " · " + number.format(item.units) + " units" +
    (total ? " · " + (item.units * 100 / total).toFixed(1) + "%" : "") +
    " · ৳" + number.format(item.revenueCents / 100);
}

function chart(canvas, items, type) {
  const output = document.getElementById(canvas.getAttribute("aria-describedby"));
  let active = -1;
  let points = [];
  const total = items.reduce((sum, item) => sum + item.units, 0);
  const render = () => {
    const width = canvas.getBoundingClientRect().width;
    if (!canvas.isConnected || width < 1) return;
    const height = type === "bars" ? Math.max(240, items.length * 48 + 24) : 270;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = height * ratio;
    canvas.style.height = height + "px";
    const context = canvas.getContext("2d");
    context.scale(ratio, ratio);
    context.font = '13px Manrope, "Segoe UI", sans-serif';
    context.textBaseline = "middle";
    points = [];
    if (type === "pie") {
      const radius = Math.max(1, Math.min(width / 2 - 20, 118));
      let start = -Math.PI / 2;
      items.forEach((item, index) => {
        const end = start + item.units / total * Math.PI * 2;
        context.beginPath();
        context.moveTo(width / 2, height / 2);
        context.arc(width / 2, height / 2, radius + (active === index ? 5 : 0), start, end);
        context.closePath();
        context.fillStyle = colors[index % colors.length];
        context.fill();
        context.strokeStyle = "#fff";
        context.lineWidth = 2;
        context.stroke();
        points.push({ start, end });
        if (item.units / total > .075) {
          const angle = (start + end) / 2;
          context.fillStyle = "#fff";
          context.textAlign = "center";
          context.fillText((item.units * 100 / total).toFixed(0) + "%", width / 2 + Math.cos(angle) * radius * .68, height / 2 + Math.sin(angle) * radius * .68);
        }
        start = end;
      });
    } else if (type === "bars") {
      const maximum = Math.max(...items.map(item => item.units), 1);
      items.forEach((item, index) => {
        const y = index * 48 + 12;
        const barWidth = (width - 48) * item.units / maximum;
        context.fillStyle = "#42352f";
        context.textAlign = "left";
        context.fillText(shortLabel(context, item.label, width - 42), 0, y);
        context.fillStyle = active === index ? "#8e2a1e" : "#c44532";
        context.fillRect(0, y + 12, barWidth, 13);
        context.fillStyle = "#42352f";
        context.fillText(number.format(item.units), barWidth + 7, y + 19);
        points.push({ y: y - 10, end: y + 30 });
      });
    } else {
      const left = width < 360 ? 53 : 66;
      const right = width - 20;
      const bottom = 225;
      const top = 24;
      const maximum = Math.max(...items.map(item => item.revenueCents / 100), 1);
      context.textAlign = "right";
      for (let tick = 0; tick <= 4; tick++) {
        const y = bottom - (bottom - top) * tick / 4;
        context.strokeStyle = "#e9dfd8";
        context.beginPath();
        context.moveTo(left, y);
        context.lineTo(right, y);
        context.stroke();
        const value = maximum * tick / 4;
        context.fillStyle = "#655b56";
        const label = value >= 1000000 ? (value / 1000000).toFixed(1) + "m" : value >= 1000 ? (value / 1000).toFixed(1) + "k" : number.format(value);
        context.fillText(label, left - 8, y);
      }
      points = items.map((item, index) => ({
        x: items.length === 1 ? (left + right) / 2 : left + (right - left) * index / (items.length - 1),
        y: bottom - (bottom - top) * item.revenueCents / 100 / maximum
      }));
      context.strokeStyle = "#c44532";
      context.lineWidth = 3;
      context.beginPath();
      points.forEach((point, index) => index ? context.lineTo(point.x, point.y) : context.moveTo(point.x, point.y));
      context.stroke();
      const tickStep = Math.ceil(items.length / (width < 360 ? 3 : 5));
      points.forEach((point, index) => {
        context.fillStyle = active === index ? "#211d1b" : "#c44532";
        context.beginPath();
        context.arc(point.x, point.y, active === index ? 6 : 4, 0, Math.PI * 2);
        context.fill();
        if (index % tickStep === 0 || index === items.length - 1) {
          context.fillStyle = "#655b56";
          context.textAlign = index === 0 ? "left" : index === items.length - 1 ? "right" : "center";
          context.fillText(monthName(items[index].key), point.x, 251);
        }
      });
    }
  };
  const highlight = index => {
    active = index;
    output.textContent = index < 0 ? "Hover, tap or use the arrow keys to inspect values." :
      type === "line" ? monthName(items[index].key) + " · ৳" + number.format(items[index].revenueCents / 100) + " · " + items[index].units + " units · " + items[index].orders + (items[index].orders === 1 ? " order" : " orders") : describe(items[index], type === "pie" ? total : 0);
    render();
  };
  const inspectPointer = event => {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    let index = -1;
    if (type === "pie") {
      const dx = x - rect.width / 2;
      const dy = y - rect.height / 2;
      let angle = Math.atan2(dy, dx);
      if (angle < -Math.PI / 2) angle += Math.PI * 2;
      if (Math.hypot(dx, dy) <= Math.min(rect.width / 2 - 20, 123)) index = points.findIndex(point => angle >= point.start && angle < point.end);
    } else if (type === "bars") index = points.findIndex(point => y >= point.y && y <= point.end);
    else index = points.reduce((nearest, point, i) => Math.abs(point.x - x) < Math.abs(points[nearest].x - x) ? i : nearest, 0);
    if (index !== active) highlight(index);
  };
  canvas.addEventListener("pointermove", inspectPointer);
  canvas.addEventListener("pointerdown", inspectPointer);
  canvas.addEventListener("pointerleave", () => highlight(-1));
  canvas.addEventListener("focus", () => highlight(0));
  canvas.addEventListener("keydown", event => {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = ["ArrowRight", "ArrowDown"].includes(event.key) ? active + 1 : active - 1;
    highlight(event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (next + items.length) % items.length);
  });
  const legend = canvas.closest("section").querySelectorAll("[data-chart-index]");
  legend.forEach(button => {
    const pick = () => highlight(Number(button.dataset.chartIndex));
    button.addEventListener("click", pick);
    button.addEventListener("focus", pick);
  });
  const observer = new ResizeObserver(render);
  observer.observe(canvas.parentElement);
  render();
  return () => observer.disconnect();
}

export function mountSalesCharts(data, filters) {
  const charts = [
    ["chart-categories", data.categories, "pie"],
    ["chart-types", data.types, "pie"],
    ["chart-products", data.products.slice(0, 8), "bars"],
    ["chart-prices", data.priceRanges.slice().sort((a, b) => a.key - b.key), "bars"],
    ["chart-months", monthlySeries(data.months, filters.from, filters.to), "line"]
  ];
  const cleanups = charts.filter(([id, items]) => document.getElementById(id) && items.length)
    .map(([id, items, type]) => chart(document.getElementById(id), items, type));
  return () => cleanups.forEach(cleanup => cleanup());
}

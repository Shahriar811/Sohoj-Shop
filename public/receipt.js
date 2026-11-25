const encoder = new TextEncoder();

function wrap(context, value, width, maxLines = 2) {
  const lines = [];
  for (const word of String(value).replace(/\s+/g, " ").trim().split(" ")) {
    const index = lines.length - 1;
    const joined = index < 0 ? word : lines[index] + " " + word;
    if (index >= 0 && context.measureText(joined).width <= width) lines[index] = joined;
    else if (lines.length < maxLines) lines.push(word);
    else {
      lines[index] += "…";
      break;
    }
  }
  return lines.map(line => {
    if (context.measureText(line).width <= width) return line;
    const chars = Array.from(line);
    while (chars.length && context.measureText(chars.join("") + "…").width > width) chars.pop();
    return chars.join("") + "…";
  });
}

function paintPage(order, items, page, pages, money, date, method) {
  const canvas = document.createElement("canvas");
  canvas.width = 1120;
  canvas.height = 1584;
  const ctx = canvas.getContext("2d", { alpha: false });
  const ink = "#211d1b";
  const muted = "#5b504b";
  const accent = "#b43e2c";
  const font = 'Manrope, "Segoe UI", Arial, sans-serif';
  function text(value, x, y, size = 25, weight = 500, color = ink, align = "left") {
    ctx.font = weight + " " + size + "px " + font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(value, x, y);
  }
  function line(y) {
    ctx.strokeStyle = "#e9ded7";
    ctx.beginPath();
    ctx.moveTo(74, y);
    ctx.lineTo(1046, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f9ede6";
  ctx.fillRect(0, 0, canvas.width, 220);
  text("SOHOJ SHOP", 74, 83, 28, 800, accent);
  text("Order slip", 74, 151, 59, 800);
  text("DEMO ORDER", 1046, 85, 22, 800, accent, "right");
  text(order.id, 1046, 145, 27, 800, ink, "right");
  text("PLACED (DHAKA)", 74, 273, 20, 800, muted);
  text(date(order.createdAt), 74, 311);
  text("PAYMENT", 74, 366, 20, 800, muted);
  text(method + " · " + order.status, 74, 402);

  text("RECIPIENT", 570, 273, 20, 800, muted);
  const recipient = wrap(ctx, order.delivery.name, 476, 1)[0];
  text(recipient, 570, 311);
  text(order.delivery.phone, 570, 344);
  wrap(ctx, order.delivery.address, 476, 2).forEach((part, index) => text(part, 570, 375 + index * 27, 22, 500, muted));

  ctx.fillStyle = "#f8f2ee";
  ctx.fillRect(74, 445, 972, 49);
  text("ITEM", 91, 476, 21, 800);
  text("QTY", 758, 476, 21, 800, ink, "right");
  text("AMOUNT", 1029, 476, 21, 800, ink, "right");
  items.forEach((item, index) => {
    const y = 535 + index * 61;
    ctx.font = "500 25px " + font;
    const names = wrap(ctx, item.name, 590);
    names.forEach((name, lineIndex) => text(name, 91, y + lineIndex * 25));
    text(String(item.quantity), 758, y, 25, 550, ink, "right");
    text(money(Math.round(item.price * 100) * item.quantity / 100), 1029, y, 25, 650, ink, "right");
    line(y + 29);
  });

  if (page === pages) {
    text("Subtotal", 795, 1336, 23, 600, muted, "right");
    text(money(order.subtotal), 1046, 1336, 23, 650, ink, "right");
    text("Delivery", 795, 1372, 23, 600, muted, "right");
    text(order.shipping ? money(order.shipping) : "Free (demo)", 1046, 1372, 23, 650, ink, "right");
    text("Total", 795, 1436, 30, 800, ink, "right");
    text(money(order.total), 1046, 1436, 32, 800, accent, "right");
  }
  line(1490);
  text("Simulated payment · No funds charged", 74, 1529, 19, 650, muted);
  text("Page " + page + " / " + pages, 1046, 1529, 19, 650, muted, "right");
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("The order slip could not be created.")), "image/jpeg", .9));
}

function createPdf(images) {
  const parts = [];
  const offsets = [0];
  let length = 0;
  function append(content) {
    const part = typeof content === "string" ? encoder.encode(content) : content;
    parts.push(part);
    length += part.byteLength;
  }
  function object(id, content, binary) {
    offsets[id] = length;
    append(id + " 0 obj\n" + content);
    if (binary) {
      append("\nstream\n");
      append(binary);
      append("\nendstream");
    }
    append("\nendobj\n");
  }
  append("%PDF-1.4\n");
  append(new Uint8Array([37, 226, 227, 207, 211, 10]));
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, "<< /Type /Pages /Count " + images.length + " /Kids [" + images.map((_, i) => (3 + i * 3) + " 0 R").join(" ") + "] >>");
  images.forEach((image, index) => {
    const page = 3 + index * 3;
    object(page, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Slip " + (page + 1) + " 0 R >> >> /Contents " + (page + 2) + " 0 R >>");
    object(page + 1, "<< /Type /XObject /Subtype /Image /Width 1120 /Height 1584 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + image.byteLength + " >>", image);
    const commands = encoder.encode("q\n595 0 0 842 0 0 cm\n/Slip Do\nQ\n");
    object(page + 2, "<< /Length " + commands.byteLength + " >>", commands);
  });
  const xref = length;
  append("xref\n0 " + offsets.length + "\n0000000000 65535 f \n");
  offsets.slice(1).forEach(offset => append(String(offset).padStart(10, "0") + " 00000 n \n"));
  append("trailer\n<< /Size " + offsets.length + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n");
  return new Blob(parts, { type: "application/pdf" });
}

export async function downloadReceipt(order, money, date, method) {
  await document.fonts.ready;
  const perPage = 13;
  const pages = Math.ceil(order.items.length / perPage);
  const images = [];
  for (let index = 0; index < pages; index++) {
    const page = await paintPage(order, order.items.slice(index * perPage, (index + 1) * perPage), index + 1, pages, money, date, method);
    images.push(new Uint8Array(await page.arrayBuffer()));
  }
  const url = URL.createObjectURL(createPdf(images));
  const link = document.createElement("a");
  link.href = url;
  link.download = "Sohoj-Shop-" + order.id + ".pdf";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

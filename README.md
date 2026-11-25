# Sohoj Shop

Sohoj Shop is a Bangladesh demo store with 100 products across 10 electronics and lifestyle categories. The storefront uses Bangladeshi taka. Customers sign in to view product galleries, search and filter the catalog, place simulated orders, and download PDF order slips.

## Run locally

Requires Node.js 22.13 or later. There are no npm dependencies.

```powershell
npm.cmd run dev
```

Open [localhost:4173](http://127.0.0.1:4173). The local SQLite database is created at `.data/shop.sqlite`. The Cloudflare Worker build uses D1 for the hosted database. Local and hosted data are independent.

`npm.cmd run build` creates the hosted worker in `dist/server/index.js`. The source migrations are in `drizzle/`.

## Demo accounts

Use **Sign in** to choose any of these accounts or enter the credentials manually. All profiles, email addresses, passwords, and phone numbers below are demo fixtures.

| Role | Name | Email | Password | Phone |
| --- | --- | --- | --- | --- |
| Shopper | Nusrat Kabir | `nusrat.kabir783@sohoj.example` | `Sohoj-p9upv393vee!` | +880 0000-418776 |
| Shopper | Arif Hasan | `arif.hasan410@sohoj.example` | `Sohoj-79sF93k7GnJ!` | +880 0000-531224 |
| Shopper | Safa Rahman | `safa.rahman566@sohoj.example` | `Sohoj-Jk9Qhd67uvk!` | +880 0000-725877 |
| Shopper | Tanvir Alam | `tanvir.alam183@sohoj.example` | `Sohoj-6JhF2B3M3h9!` | +880 0000-414706 |
| Shopper | Meher Nabila | `meher.nabila163@sohoj.example` | `Sohoj-WvWTRdekTe3!` | +880 0000-508932 |
| Shopper | Rafi Ahmed | `rafi.ahmed673@sohoj.example` | `Sohoj-vzeGGJ6uMd9!` | +880 0000-242014 |
| Shopper | Anika Sultana | `anika.sultana373@sohoj.example` | `Sohoj-xsBRkQ7xuJk!` | +880 0000-631873 |
| Shopper | Hasib Chowdhury | `hasib.chowdhury733@sohoj.example` | `Sohoj-MQ6ep9vGs27!` | +880 0000-262731 |
| Shopper | Samira Islam | `samira.islam782@sohoj.example` | `Sohoj-eBLWQekQenn!` | +880 0000-720677 |
| Shopper | Imran Hossain | `imran.hossain846@sohoj.example` | `Sohoj-Qu66RMe7vGs!` | +880 0000-531796 |
| Admin | Sohoj Admin | `admin@sohoj.example` | `Sohoj-sFGGLeFLx2u!` | +880 0000-000000 |

## Admin dashboard

- **Orders** shows each customer, order time in Dhaka, ordered items, total, ranked products and PDF slips.
- **Products** lets the admin add products, upload photos or paste image URLs, edit prices and descriptions, and archive products.
- **Contact settings** accepts the shop’s Facebook URL, phone number and decimal latitude and longitude. The phone number powers both the click-to-call and WhatsApp links. Maps uses the coordinates to open the shop’s location.

## Catalog sources

The seed catalog lists each retailer’s reference price and photo sources in `server/products.json`. Prices were collected on 25 November 2026 and remain fixed in the demo until changed by an admin. The Rolex price is a BDT estimate based on the manufacturer’s US MSRP. The 10 fragrances are a curated selection of international releases.

The login and bKash, Nagad and card checkout are simulations. Use the provided profiles and sample addresses. Approving a simulated payment records an order, while declining it preserves the cart.

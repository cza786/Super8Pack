# SUPER 8 PACK storefront

A responsive Vite and React prototype for browsing wholesale products and placing simulated B2B orders. Start with Node.js 22 or newer.

```sh
npm ci
npm run dev
npm run check
npm test
npm run build
npm run preview
```

Open the URL Vite prints. To review from a phone on the same network, use the printed Network URL if your firewall allows local access. For static hosting, publish `dist` at the origin root and configure history fallback to `/index.html` for application routes. The bundled `_redirects` provides that fallback on Netlify.

## Client walkthrough

1. Add four Brown burger box cartons at €39 net and one Salad bowl 750 ml carton at €76 net. The cart shows €232 net and €68 remaining to reach the delivery minimum.
2. Increase the salad bowls to two cartons. The subtotal becomes €308 net.
3. Continue to checkout as a guest and select **Continue as demo business**. The cart carries through sign-in.
4. Choose Delivery and the eligible demo address to confirm free delivery. Switch to the out-of-area address to see delivery blocked while pickup remains available.
5. Submit an eligible demo order. Refresh its confirmation and open the same reference from **My account → Orders**. Try reordering the seeded history to see an updated price or an unavailable item.

## Edit the prototype

- Catalog, department navigation and shared storefront labels live in `src/catalog.ts`. Account and checkout copy lives in `src/buyer.tsx`.
- Local generated demo product imagery lives in `public/products`. Product specs, availability and prices are illustrative, with the three example prices taken from the brief.
- Storefront colors are CSS variables in `src/styles.css`. The navy-header wordmark is the `Wordmark` component in `src/components.tsx`. The supplied logo remains in `assets`.
- Delivery minimum, demo eligibility, fictional business details and seeded order history live in `src/model.ts`. Cart totals use integer cents.
- The cart, favorites, company, address book and orders stay in browser storage for that origin. Clear the site data to reset the demo.

## Open business decisions

Confirm the €300 threshold tax basis, VAT treatment and final payable display, the real delivery area and freight exceptions, and whether Giro should be offered. Replace sample catalog specifications, imagery, stock availability and prices with verified client data before launch. The order timeline, business sign-in, and payments are simulated in the browser.

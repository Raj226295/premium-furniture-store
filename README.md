# Hearth & Form

A responsive furniture storefront demo built with React, Vite, Tailwind CSS, and React Router. The interface takes its layout cues from the furniture-shop reference and uses a fictional brand and illustrative product data.

## Run locally

```sh
npm install
npm run dev
```

Create a production bundle with `npm run build`; run the project lint check with `npm run lint`.

## Demo features

- Browse, search, filter, and sort the furniture catalog.
- Open product details, add pieces to the cart, and save favorites.
- Adjust quantities and keep cart and wishlist state in browser localStorage.
- Try the contact, newsletter, FAQ, sample order tracking, sign-in, registration, and checkout flows.
- Resize down to mobile to use the compact navigation and layouts.

This project has no backend. It does not create accounts or orders, send messages, or collect payment. Reviews, ratings, prices, promotions, and store policies are illustrative. Product photography is served by Unsplash.

## Structure

- `src/components/` — shared page layout, common UI, and product cards.
- `src/context/` and `src/hooks/` — persistent cart and wishlist state.
- `src/data/` — demo catalog and category content.
- `src/pages/` — storefront, account, support, cart, and checkout routes.
- `src/App.css` and `src/index.css` — responsive design system and Tailwind entry point.

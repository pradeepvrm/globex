# Globex Storefront

The React storefront for [Globex](https://globexx.vercel.app/), a fashion e-commerce application. It provides product discovery, customer account pages, cart and wishlist interactions, checkout, order history, and an admin interface.

**Repository:** [github.com/pradeepvrm/globex](https://github.com/pradeepvrm/globex.git)  
**Live site:** [globexx.vercel.app](https://globexx.vercel.app/)  
**Backend repository:** [github.com/pradeepvrm/globex-backend](https://github.com/pradeepvrm/globex-backend.git)

## Features

- Responsive storefront with home, product listing, and product detail pages.
- Product search, category navigation, brand and price filters, discount filters, and sorting.
- Registration and login with username/email and password, plus Google sign-in.
- User profile and order history.
- Cart and wishlist stored in browser local storage, with separate storage keys per user.
- Checkout with cash on delivery or Razorpay online payment.
- Product reviews for eligible delivered orders.
- Admin dashboard for product, order, and user management.

## Technology

- React 19
- Vite
- React Router
- Tailwind CSS
- Oxlint

## Project structure

```text
frontend/
├── public/             # Static files and product imagery
├── src/
│   ├── assets/         # UI artwork and icons
│   ├── auth/           # Authentication context and session state
│   ├── components/     # Shared storefront and admin UI
│   ├── data/           # API helper and local-storage hook
│   ├── pages/          # Store, account, checkout, and admin screens
│   ├── utils/          # Razorpay browser loader
│   ├── App.jsx          # Routes
│   └── main.jsx         # App entry point
├── vercel.json          # SPA route rewrite
└── vite.config.js       # Vite, Tailwind, and local API proxy
```

## Requirements

- Node.js and npm
- The Globex backend API running locally or deployed
- Google OAuth and Razorpay public key configuration if using those checkout/sign-in features

## Configuration

Create `frontend/.env.local`:

```dotenv
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

`VITE_API_URL` is the backend origin; API calls append `/api/...`. For the live site, configure this variable to the deployed backend URL. The backend must allow the frontend origin in its CORS `ALLOWED_ORIGINS` setting.

Vite variables prefixed with `VITE_` are included in browser code. Only put public client IDs and public keys here; never put database passwords, JWT secrets, Razorpay secret keys, or Supabase service credentials in the frontend environment.

The Vite development server also proxies `/api` requests to `http://localhost:3000`. Use a running local backend for this proxy path.

## Run locally

```bash
npm install
npm run dev
```

Vite prints the local URL (usually `http://localhost:5173`). For local use, start the separate backend project as well and configure `VITE_API_URL`.

## NPM scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run Oxlint |

## Application routes

| Route | Page |
| --- | --- |
| `/` | Home page |
| `/products` | Product catalog, search, and filters |
| `/products/:productId` | Product details and reviews |
| `/sign-in` | Sign-in page |
| `/sign-up` | Registration page |
| `/wishlist` | Saved products |
| `/cart` | Shopping cart |
| `/checkout` | Checkout flow |
| `/profile` | Customer profile and order history |
| `/contact` | Contact form |
| `/admin` | Admin dashboard (admin account required) |

## Data flow and behavior

- `fetchApi` is the shared API helper. It sends the session JWT as a Bearer token when present and checks the API's `{ success, msg, data }` response format.
- Authentication state is managed by `AuthContext`. The JWT is held in session storage and the user claims are read from the token for UI state.
- Cart and wishlist entries are persisted in local storage using user-specific keys. They remain on that browser and are not synchronized between devices.
- Product data, accounts, reviews, and orders come from the backend. Catalog text search is available through the API; several catalog filters and sorting options are applied client-side.
- Razorpay checkout creates a payment order through the backend, opens the Razorpay checkout UI, and sends the result to the backend for verification before saving the order.
- The admin route guard improves navigation behavior; the backend independently enforces admin authorization for protected operations.

## Deployment

The repository includes a Vercel rewrite so client-side routes resolve to the SPA. Configure the Vercel project to build this frontend directory with `npm run build` and publish `dist/`. Add `VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID`, and `VITE_RAZORPAY_KEY_ID` in the deployment environment as needed. Configure the backend CORS allowlist to include `https://globexx.vercel.app`.

## License

No license file is currently included in this repository.

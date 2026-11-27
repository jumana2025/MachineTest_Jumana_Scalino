# Sunday Club Café

Responsive React 18 café website and admin dashboard built with Vite, React Router, and Axios. Client data and admin records are loaded from the supplied Scalino API; the app does not seed or substitute mock records.

## Setup

Requirements: Node.js and npm.

```bash
npm install
```

Copy `.env.example` to `.env.local` and set the local admin demo credentials. The API URL is already set to the supplied service:

```env
VITE_API_BASE_URL=https://mockapi.scalinotechnologies.com/api/v1
VITE_ADMIN_USERNAME=admin
VITE_ADMIN_PASSWORD=choose-a-local-demo-password
```

Start the app:

```bash
npm run dev
```

Available checks:

```bash
npm run build
npm run lint
```

## Client website

- Live menu items and categories with category filters, offer pricing, loading, empty, and error states.
- Live team members, testimonials, and opening hours.
- Reservation request form with required fields, guest limits, phone validation, and submission feedback.
- Contact form with browser validation and submission feedback.
- Responsive home, menu, story, contact, and reservation routes.

## Admin panel

Open `/admin/login` or choose Admin from the navigation. The local demo defaults (when the two admin environment variables are omitted) are:

- Username: `admin`
- Password: `sundayclub-demo`

The Swagger API has no admin login endpoint, so this sign-in is a browser-session gate only; it is not server authentication and must not be used to protect a production system. Set local credentials through `.env.local`; never commit that file.

The dashboard reads live record counts. Admin sections support:

- Add, edit, and delete menu categories and menu items.
- Add, edit, and delete team members, testimonials, and opening hours.
- View and delete reservations and contact messages.

The admin UI asks for confirmation before deletion. Only operate on records you are authorized to manage. If making test records, prefix them with your name and clean up only those records before submission.

## API structure

- `src/api/apiClient.js`: shared Axios client, JSON `Accept` header, `ResponseCode` validation, and normalized errors.
- `src/api/cafeService.js`: team, testimonial, opening-hour, reservation, and contact operations.
- `src/api/menuService.js`: menu-category and menu-item operations.
- `src/admin/adminResources.js`: reusable admin CRUD field and endpoint configuration.

The browser app calls the supplied API directly. No live create, update, or delete requests were made while implementing the frontend.

# RFP Frontend (React + Vite)

**Project**

This repository contains the frontend for the RFP (Request for Proposal) application built with React and Vite. It is a single-page app that communicates with a backend API to create, list, send, and compare RFPs and manage vendors.

**Quick Context**

- **Framework:** React (Vite)
- **Package manager:** npm / yarn (examples use `npm`)
- **Styling:** plain CSS (see `src/index.css`, `src/App.css`)
- **Routing:** `react-router-dom`

**Features**

- Create and generate RFPs
- List and view RFP details
- Send RFPs to vendors
- Compare proposals
- Vendor management (create, update, delete)

**Tech Stack**

- React 19
- Vite
- Axios for API calls
- ESLint for linting

**Prerequisites**

- Node.js 18+ and npm (or yarn)
- A running backend API (see `VITE_API_URL` environment variable)

**Getting Started**

1. Clone the repo and change into the frontend folder:

```bash
git clone <your-repo-url>
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Create a local environment file `./.env` (or use your system env) and set the backend API base URL:

```bash
# .env
VITE_API_URL=http://localhost:5000/api
```

4. Run the dev server:

```bash
npm run dev
```

The app will start and Vite will show the local dev URL (typically `http://localhost:5173`).

**Available Scripts**

Use these commands from the `frontend` folder.

```bash
npm run dev      # Start development server (vite)
npm run build    # Create production build
npm run preview  # Preview production build locally
npm run lint     # Run ESLint over the codebase
```

**Environment variables**

- `VITE_API_URL` — base URL for the backend API (required). Example: `http://localhost:5000/api`.

Place the variable in a `.env` file at the project root or supply it in your environment. Vite exposes variables prefixed with `VITE_` to the client; `src/services/api.js` reads `import.meta.env.VITE_API_URL`.

**Project Structure (important files)**

- `index.html` — app entry HTML
- `package.json` — scripts and dependencies
- `vite.config.js` — Vite configuration
- `src/main.jsx` — React entry point
- `src/App.jsx` — main app component and routes
- `src/components/Layout.jsx` — common layout
- `src/pages/` — page components: `Dashboard.jsx`, `RFPList.jsx`, `RFPDetails.jsx`, `CreateRFP.jsx`, `Comparison.jsx`, `Vendors.jsx`
- `src/services/api.js` — Axios instance and API helper methods
- `src/assets/` — images and static assets

**API / Services**

This frontend uses the Axios instance in `src/services/api.js`. The module expects `VITE_API_URL` to be set and exposes helpers such as:

- `rfpAPI.generate(text)` — POST `/rfp/generate`
- `rfpAPI.list()` — GET `/rfp/list`
- `rfpAPI.getById(id)` — GET `/rfp/:id`
- `rfpAPI.sendToVendors(rfpId, vendorIds)` — POST `/rfp/send`
- `rfpAPI.getProposals(id)` — GET `/rfp/:id/proposals`
- `rfpAPI.compare(id)` — GET `/rfp/:id/comparison`

- `vendorAPI.list()` — GET `/vender/list`
- `vendorAPI.create(data)` — POST `/vender/create`
- `vendorAPI.update(id, data)` — PUT `/vender/update/:id`
- `vendorAPI.delete(id)` — DELETE `/vender/delete/:id`

- `emailAPI.parseTest(body)` — POST `/email/parse-test`

Note: The backend endpoint paths are inferred from the `api.js` client and must match the backend implementation. Adjust `VITE_API_URL` accordingly.

**Deployment**

1. Build the app:

```bash
npm run build
```

2. Serve the `dist` folder using any static host (Netlify, Vercel, Surge) or a static server such as `serve`:

```bash
npm install -g serve
serve -s dist
```

**Linting & Formatting**

- ESLint is configured; run `npm run lint` to check the codebase. Add or update `.eslintrc` as required by your style rules.

**Testing**

This frontend does not include automated tests by default. If you need tests, consider adding Jest + React Testing Library or Vitest.

**Assignment Submission Checklist**

- [ ] Ensure `VITE_API_URL` is set for the grader or provide a running backend.
- [ ] Confirm `npm run build` completes without errors.
- [ ] Include any backend instructions or mock data required to run the frontend.
- [ ] Zip the `frontend` folder or provide a git repo link as required.

**Troubleshooting**

- If API calls fail, confirm `VITE_API_URL` is reachable in the browser and CORS is enabled on the backend.
- If the dev server port is in use, Vite will suggest an alternate port — follow the terminal output.

**Author / Notes**

This README was prepared for the assignment submission. If you want, I can also:

- Add a short CONTRIBUTING section
- Add sample `.env.example` with recommended values
- Add a `docker` guide or a simple static-server Dockerfile for deployment

---

If you'd like, I can now add a `.env.example` and a short submission guide tailored to your backend setup.

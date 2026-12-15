# 🤝 ShareHub — Community Item Sharing Platform

> **"Community members buy books, equipment, tools etc. they use only occasionally while others nearby need temporary access. ShareHub makes sharing convenient, reliable, and accountable."**

A community item-sharing platform built for reliable, condition-verified neighbor-to-neighbor borrowing of books, tools, electronics, and household equipment.

---

## ⚡ Quick Start

### 1. Install Dependencies & Start the Application
```bash
npm install
npm run seed
npm run dev
```
- **Backend API**: `http://localhost:3000`
- **Frontend Web UI**: `http://localhost:5173`

*(Alternatively, run backend with `npm run dev:server` and frontend with `npm run dev:client` in separate terminals).*

### 2. Run Automated Test Suite
To verify the full 12-step borrow lifecycle, business rules, checklists, and edge cases:
```bash
npm test
```

### 3. Re-seed Demo Data Anytime
```bash
npm run seed
```

---

## ☁️ Deploying to Render

This repository includes a [`render.yaml`](./render.yaml) Blueprint for one-click deployment as a single Node.js Web Service (Express serves both the `/api/*` endpoints and the compiled React `dist/` frontend):

- **Build Command:** `npm install --include=dev && npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:**
  - `NODE_VERSION`: `22.14.0` (required for built-in `node:sqlite`)
  - `JWT_SECRET`: auto-generated secret
  - `DB_PATH` *(optional)*: e.g. `/var/data/sharehub.db` if using a Render Persistent Disk
  - `VITE_API_URL` *(optional)*: only needed if hosting the frontend separately on a Static Site; leave unset for same-origin single-service hosting.

---

## 🔑 Pre-seeded Demo Accounts

All accounts use the password: **`Test1234`**

| Name | Email | Location | Pre-seeded Items |
| :--- | :--- | :--- | :--- |
| **Amit Kumar** | `amit@example.com` | Sector 15, Noida | Clean Code (Book, Free), Bosch Impact Drill (Tools, ₹50/day), Epson Projector (Electronics, ₹200/day) |
| **Priya Sharma** | `priya@example.com` | Sector 22, Gurgaon | Eco Yoga Mat (Sports, Free), Inalsa Stand Mixer (Kitchen, ₹100/day), Electric Garden Trimmer (Garden, ₹80/day) |
| **Rahul Verma** | `rahul@example.com` | Dwarka, Delhi | Canon DSLR Camera (Electronics, ₹300/day), SS Cricket Kit (Sports, ₹150/day) |

*(You can also register a brand-new user with email verification via the UI!)*

---

## 🌟 Key Features Implemented

### 1. 🔍 Mandatory Condition Baseline Report (Listing Time)
- When listing an item, the owner **must** complete a condition checklist with pre-configured parameters.
- Category-specific checks (e.g. books check cover/pages/spine; tools check blade sharpness/rust/safety; electronics check power/screen/battery).
- Free-text damage notes and accessories verification.

### 2. 🔐 Verified Step-by-Step Borrow Lifecycle
- **Step 1: Request**: Borrower selects dates (max 30 days) and adds a message.
- **Step 2: Owner Approval**: Owner reviews incoming request in their dashboard and approves (auto-declines competing requests).
- **Step 3: Return Commitment Gate**: Borrower must review the terms, commit to returning by the deadline, and acknowledge the fee/deposit before any contact details are revealed.
- **Step 4: Contact & Offline Payment Reveal**: Upon signing, the owner's email & terms are unlocked so parties settle rental fees and deposits directly in cash or UPI.
- **Step 5: Handover Checklist**: Owner verifies the item's live condition with the borrower present to record an immutable baseline snapshot.
- **Step 6: Borrower Return**: Borrower marks the item as returned after handoff.
- **Step 7: Return Checklist & Delta Comparison**:
  - Owner inspects the returned item against the handover checklist.
  - **Identical match** ➔ System confirms full deposit refund with zero deduction.
  - **Condition differences detected** ➔ Highlights mismatches (scratches, cleanliness, missing parts) and allows owner to specify a damage fee (capped at deposit amount).
- **Step 8: Archived History**: Complete transaction log with both checklists archived for auditability.

### 3. 📢 Community Needs Board ("Post a Need")
- Reverse marketplace: If members can't find an item, they post their requirement with an urgency level (High, Medium, Low).
- Neighbors can submit offers directly, link their existing listed items, or propose custom terms.
- Requester can accept/decline offers with one click.

### 4. 🛡️ Security & Integrity
- Bcrypt password hashing (10 salt rounds).
- Password strength indicator (uppercase, lowercase, numeric, 8+ chars).
- 6-digit email verification token simulation.
- Protected routes and JWT bearer tokens (`requireVerified` middleware).
- Auto-overdue detection badges for items kept past committed return dates.

---

## 🏗️ Architecture

- **Frontend**: React 18, Vite 6, Tailwind CSS v3, React Router v6.
- **Backend**: Node.js, Express, `node:sqlite` (Node's high-performance built-in SQLite engine — zero native compilation issues).
- **Database**: SQLite with WAL mode (`server/sharehub.db`) and relational foreign keys.

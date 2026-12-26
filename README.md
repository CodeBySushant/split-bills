# Split Bills

**Assessment ID: INT-03**

Friends share expenses on a trip. Anyone can pay for something, and the app works out who owes whom.

- **Backend:** Node.js, Express 5
- **Frontend:** React (Vite)
- **Database:** PostgreSQL
- **Language:** JavaScript

## Run it

You need Node.js 22.12 or newer, and PostgreSQL 13 or newer (local, or a free Neon/Supabase database).

### 1. Database

For a local database, create an empty one (or create `split_bills` in pgAdmin). Skip this for a cloud database.

```bash
createdb -U postgres split_bills
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`: set `DATABASE_URL` to your database and `JWT_SECRET` to any long random string. Then:

```bash
npm run db:setup
npm run dev
```

`db:setup` creates the tables and demo users. It is safe to run again. The API runs at http://localhost:4000.

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

### Demo users

| Name | Email | Password |
|---|---|---|
| Amit | amit@example.com | demo1234 |
| Riya | riya@example.com | demo1234 |
| Karan | karan@example.com | demo1234 |

### Tests

Run `npm test` in `backend` (split and balance calculations) or in `frontend` (rupee and paise conversion).

## API

All amounts are integers in paise. Every route except login needs the header `Authorization: Bearer <token>`.

| Method | Route | Body |
|---|---|---|
| POST | `/auth/login` | `{ email, password }` |
| GET | `/users` | |
| POST | `/groups` | `{ name, memberIds }` |
| GET | `/groups` | |
| GET | `/groups/:id` | |
| POST | `/groups/:id/expenses` | `{ description, amount, paidBy }` |
| POST | `/groups/:id/settlements` | `{ from, to, amount }` |

Errors look like `{ "error": "message" }`: 400 invalid input, 401 not logged in, 403 not a member of the group.

## Questions

### 1. How do you split an amount that doesn't divide equally, and why must the shares add up exactly?

I divide the amount equally and round down, then give the leftover paise one by one to members in alphabetical order. So ₹100 among 3 people becomes 3334, 3333 and 3333 paise.

If all three shares were 3333, the total would be 9999 paise instead of 10000. One paisa would go missing, and the group's balances would no longer add up to zero.

### 2. Do you store balances or calculate them from expenses each time? What is the trade-off?

I calculate them from the expenses and settle-up payments every time the group page is opened. I don't store them, because everything needed is already in the database.

This way the balances always match the latest data. If I stored them, an expense could be saved but the balance update could fail, and the balance would be wrong.

The downside is speed. With thousands of expenses the group page would get slower, because every one of them has to be processed. Indexes, better queries or cached balances would help with that.

## Assumptions

- `memberIds` may or may not include the creator. The creator is always added, and duplicates are ignored.
- I added `GET /users`, because the "Create group" form needs a list of users to pick from.
- Any member can add an expense paid by any other member.
- Leftover paise go to members in alphabetical order, one paisa each.
- A group that doesn't exist also returns 403, so outsiders can't find out which groups exist.
- Any member can record a payment between two members, but not for more than is owed.

## Bonus features

- Settle up: record a payment, which updates the balances
- "Who pays whom" suggestions
- Unit tests for the split and balance calculations
- Mobile layout

## Skipped, or would improve with more time

- Editing or deleting expenses and payments
- Changing the members of a group after it is created. Shares are calculated from the current members, so this would first need each expense's shares to be saved
- Automated tests for the API routes
- Database indexes and pagination for groups with many expenses
- Limiting repeated failed logins
- Safer token storage: the JWT is in `localStorage`, and an httpOnly cookie would protect it better from malicious scripts
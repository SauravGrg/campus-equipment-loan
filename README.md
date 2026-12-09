# Campus Equipment Loans

A web app for borrowing AV gear and other equipment from the campus depot.
Built with Next.js (App Router), TypeScript and SQLite.

- **Requesters** request equipment and track their request (no account needed)
- **Coordinators** approve or deny requests
- **Depot Staff** mark equipment as picked up and returned

## How to run it

You need Node.js 20 or newer.

1. Install the packages:
   ```bash
   npm install
   ```

2. Make sure there is a `.env` file in the project folder with:
   ```
   NEXTAUTH_SECRET=any-long-random-text
   NEXTAUTH_URL=http://localhost:3000
   ```

3. Create the database and sample data:
   ```bash
   node setup.js
   ```

4. Start the app:
   ```bash
   npm run dev
   ```

5. Open http://localhost:3000

Running `node setup.js` again resets the database back to the sample data.

## Test logins

| Role        | Email                          | Password   |
|-------------|--------------------------------|------------|
| Coordinator | coordinator@mohawkcollege.ca   | coord123   |
| Depot Staff | depot@mohawkcollege.ca         | depot123   |

## Pages

| Page                    | Who            |
|-------------------------|----------------|
| `/`                     | Everyone       |
| `/equipment`            | Everyone       |
| `/request`              | Everyone       |
| `/track/[code]`         | Everyone       |
| `/login`                | Staff          |
| `/coordinator`          | Coordinator    |
| `/coordinator/settings` | Coordinator    |
| `/depot`                | Depot Staff    |

## API

Read-only endpoints. The Coordinator can turn them on or off from the Coordinator page.

- `GET /api/equipment` - all equipment
- `GET /api/equipment/search?name=mic` - search by name
- `GET /api/equipment/search?category=Audio-Visual` - filter by category

When the API is turned off, both return status `503`.
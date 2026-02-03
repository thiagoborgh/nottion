# Provisioning Postgres (Supabase) & Migrating Prisma

Steps to provision a Postgres database on Supabase and deploy Prisma migrations.

1) Create Supabase project
   - Go to https://app.supabase.com and sign in.
   - Create a new project (choose org, project name, password, region).

2) Get the connection string
   - In Supabase project dashboard → Settings → Database → Connection string
   - Copy the `postgres://...` string (use the standard connection string, not the pgbouncer one for migrations).

3) Configure environment variables
   - In your local `backend` folder copy `.env.example` → `.env` and paste the `DATABASE_URL` value.

4) Run Prisma generate + migrate (locally)

```bash
cd backend
# install deps if needed
npm install

# generate the client
npx prisma generate

# for local development (applies migrations and creates shadow DB if needed)
npx prisma migrate dev --name init

# for production/staging use (deploy existing migrations)
npx prisma migrate deploy
```

5) Test connection
   - Start the backend with the `DATABASE_URL` set and verify logs show successful DB connection.

6) Deploy
   - Set `DATABASE_URL` and `JWT_SECRET` in your hosting provider's environment variables (Vercel/Railway/Render).
   - Use `npx prisma migrate deploy` in your CI job before starting the server.

Notes
- If you migrate from SQLite to Postgres, you may need to export/import data (e.g., CSV) or write a migration script to copy rows.
- For automated CI, add a step that runs `npx prisma migrate deploy` after provisioning.

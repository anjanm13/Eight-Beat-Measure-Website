# Self-Hosting & Homelab Guide (`8beat.org`)

This project runs as a self-contained **Next.js 16 + PostgreSQL 16** stack via Docker Compose, with uploaded photos stored on local disk (`./data/uploads`) behind a pluggable storage adapter (`src/lib/storage/index.ts`).

---

## 1. Quick Start on Your Homelab Laptop

1. **Create `.env` from the template:**
   ```bash
   cp .env.example .env
   ```
   Fill in:
   - `POSTGRES_PASSWORD` (strong random string)
   - `AUTH_SECRET` (run `openssl rand -base64 32`)
   - `ADMIN_EMAILS=business@8beat.org` (add your personal email separated by a comma if you want backup admin access)
   - `NEXT_PUBLIC_SITE_URL=https://8beat.org` (or `http://localhost:3000` while testing locally)

2. **Start PostgreSQL + the website:**
   ```bash
   docker compose up -d --build
   ```
   On first boot, the app automatically creates the PostgreSQL tables and seeds all existing albums, members, alumni, footnotes, announcements, and social links.

3. **Verify locally:**
   Open `http://localhost:3000` and `http://localhost:3000/admin`.

---

## 2. Set Up Google OAuth for `business@8beat.org`

1. Go to [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Configure the **OAuth consent screen** (External or Internal if using Google Workspace; add `business@8beat.org` as a test user if keeping it in Testing mode, or publish it—only emails in `ADMIN_EMAILS` are ever allowed in).
3. Create an **OAuth 2.0 Client ID** (Application type: **Web application**).
4. Add **Authorized redirect URIs**:
   - `https://8beat.org/api/auth/callback/google`
   - `http://localhost:3000/api/auth/callback/google` *(optional, for local dev)*
5. Paste `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` into `.env` and restart:
   ```bash
   docker compose up -d web
   ```

---

## 3. Publish to `8beat.org` via Cloudflare Tunnel (Free HTTPS, No Port Forwarding)

1. Point `8beat.org`'s DNS nameservers to Cloudflare (free plan).
2. In **Cloudflare Zero Trust → Networks → Tunnels**, create a tunnel (e.g. `8beat-homelab`) and copy the tunnel token into `CLOUDFLARE_TUNNEL_TOKEN` in `.env`.
3. In the tunnel's **Public Hostname** tab, add:
   - Domain: `8beat.org` (and optionally `www.8beat.org`)
   - Service: `http://web:3000`
4. Start the tunnel alongside the app:
   ```bash
   docker compose --profile tunnel up -d
   ```
Cloudflare now handles HTTPS, hides your home IP, and caches uploaded images (`/api/uploads/*`) at the edge.

---

## 4. Booking Form Email Setup (`business@8beat.org`)

Residential IPs can't send outbound SMTP directly, so pick either:
- **Resend (easiest)**: Sign up free at [resend.com](https://resend.com), verify `8beat.org`, set `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` in `.env`.
- **Google Workspace SMTP**: Enable 2FA on `business@8beat.org`, create an App Password, and set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USER=business@8beat.org`, `SMTP_PASS=<app-password>`.

---

## 5. Laptop Homelab Hardening & Nightly Backups

- **Prevent sleep when lid is closed** (`/etc/systemd/logind.conf`): set `HandleLidSwitch=ignore` and `HandleLidSwitchExternalPower=ignore`, then `sudo systemctl restart systemd-logind`.
- **Protect the battery**: Cap charge to 60–80% using your BIOS or `tlp` so the battery doesn't swell when plugged in 24/7.
- **Wired Ethernet**: Plug into your router if possible for steady uptime.
- **Automated backups**: Make the backup script executable and add a nightly cron job (`crontab -e`):
  ```bash
  chmod +x scripts/backup.sh
  ```
  ```cron
  0 3 * * * cd /home/anjan/Eight-Beat-Measure-Website && ./scripts/backup.sh >> ./backups/backup.log 2>&1
  ```
  *(Tip: Pair with `rclone sync ./backups gdrive:8beat-backups` so backups live off-site if the laptop ever dies.)*

---

## 6. Switching to a VPS or Cloud Later

- **Move to any VPS / AWS EC2**: Copy `.env`, `./data/uploads`, and your latest `db-*.sql.gz` backup to the new server, run `docker compose up -d`, and restore with:
  ```bash
  gunzip -c db-latest.sql.gz | docker compose exec -T db psql -U eightbeat eightbeat
  ```
- **Move to managed Postgres (Neon / Supabase / AWS RDS)**: Restore the `pg_dump` file into the managed Postgres instance and update `DATABASE_URL` (+ `DATABASE_SSL=true`).
- **Move uploads to S3 / Cloudflare R2**: Implement `StorageAdapter` in `src/lib/storage/index.ts` for S3/R2 and sync `./data/uploads` to your bucket—no UI or page code needs to change.

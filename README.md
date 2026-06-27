# 📅 Appointment Scheduler

A personal scheduling app where each person gets a unique booking link, and you get notified on Telegram for every new request.

---

## How it works

- You share a unique link with each person (e.g. `yourapp.vercel.app/book/abc123`)
- They enter their nickname, pick a date/time, optionally add a note, and submit
- You get a **Telegram message** instantly with the details
- You log into `/admin` to confirm or decline

---

## Setup (~15 minutes)

### Step 1 — Supabase (database)

1. Go to supabase.com and create a free account
2. Create a new project
3. Go to **SQL Editor**, paste the contents of `supabase-schema.sql`, and click **Run**
4. Go to **Project Settings → API** and copy:
   - Project URL → NEXT_PUBLIC_SUPABASE_URL
   - anon public key → NEXT_PUBLIC_SUPABASE_ANON_KEY
   - service_role secret key → SUPABASE_SERVICE_ROLE_KEY

### Step 2 — Telegram Bot

1. Message @BotFather on Telegram
2. Send /newbot and follow the prompts
3. Copy the bot token → TELEGRAM_BOT_TOKEN
4. Start a chat with your new bot (press Start)
5. Visit https://api.telegram.org/bot<TOKEN>/getUpdates in browser, send your bot a message, refresh — find "chat":{"id": — that number is your TELEGRAM_CHAT_ID

### Step 3 — Deploy to Vercel (free)

1. Push this folder to a GitHub repo
2. Go to vercel.com, import the repo
3. Add these Environment Variables:

   NEXT_PUBLIC_SUPABASE_URL
   NEXT_PUBLIC_SUPABASE_ANON_KEY
   SUPABASE_SERVICE_ROLE_KEY
   TELEGRAM_BOT_TOKEN
   TELEGRAM_CHAT_ID
   ADMIN_PASSWORD   (choose your own password)

4. Click Deploy!

### Step 4 — Use it

1. Visit yourapp.vercel.app/admin, sign in with ADMIN_PASSWORD
2. People tab → add each person
3. Links tab → copy their unique link and send it to them
4. When they book, Telegram pings you — confirm or decline from admin

---

## Local dev

cp .env.local.example .env.local
# fill in values
npm install
npm run dev

## Stack

Next.js 15 · Supabase · Telegram Bot API · Vercel · Tailwind CSS

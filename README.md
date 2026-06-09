# 🥏 Frisbee Fit

A team workout tracker for your ultimate frisbee squad. Built with **Next.js 14**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

## Features

- 🔐 **Auth** — Email/password sign up & login
- 📋 **Personalized workout plans** — Assigned per player (position & fitness level)
- 🏠 **Team feed** — See everyone's completed workouts in real time
- ✅ **Log workouts** — Record duration and notes for completed sessions
- 🏆 **Leaderboard** — Track total workouts, weekly activity, and streaks
- 💪🔥👏 **Reactions** — React to teammates' workouts with emoji

---

## Getting Started

### 1. Set up Supabase

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Go to **SQL Editor** and paste the contents of `supabase/schema.sql` — then click **Run**
4. Go to **Settings → API** and copy your **Project URL** and **anon public** key

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in your Supabase values:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Install dependencies & run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to the login page.

---

## Deploy to Vercel (free)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → import your repo
3. Add the two environment variables (`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
4. Click **Deploy** — Vercel gives you a public URL like `https://frisbee-fit.vercel.app`

Share the URL with your team and everyone can sign up! 🥏

---

## Project Structure

```
frisbee-fit/
├── app/
│   ├── (protected)/        # Auth-gated pages
│   │   ├── feed/           # Team workout feed
│   │   ├── my-workout/     # Personal workout plan
│   │   ├── log/            # Log a completed workout
│   │   └── team/           # Leaderboard
│   ├── auth/
│   │   ├── login/          # Login page
│   │   └── signup/         # Signup page
│   └── layout.tsx
├── components/
│   ├── Navbar.tsx          # Top bar + bottom nav
│   ├── WorkoutCard.tsx     # Feed card with reactions
│   └── ReactionBar.tsx     # Emoji reaction buttons
├── lib/
│   ├── supabase/           # Supabase client helpers
│   └── utils.ts            # Utility functions
├── types/index.ts          # TypeScript types
└── supabase/schema.sql     # Database schema
```

---

## Assigning Workout Plans

Currently workout plans are inserted directly into Supabase. To assign a plan to a player:

1. Go to your Supabase dashboard → **Table Editor** → `workout_plans`
2. Insert a row with the player's `user_id` as `assigned_to`
3. Set `exercises` as a JSON array (see schema.sql for the format)

A coach admin UI is a great next feature to build!

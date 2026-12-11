# AuctionHouse demo

A React/Vite TypeScript frontend backed by Supabase Auth, PostgreSQL, Storage and Realtime. No real payment processing. Use fictional information only.

## Setup
1. Install Node.js 22 and Git. Create a new free Supabase project at https://supabase.com/dashboard.
2. In SQL Editor, run the entire `supabase/setup.sql` once, before creating users. It creates tables, policies, RPC functions, storage and sample lots.
3. In Authentication > Users, create two users with confirmed email addresses (one customer, one manager), using unique private passwords. Use addresses you control. Promote only the manager using SQL Editor:

```sql
update public.profiles set role='manager' where id=(select id from auth.users where email='YOUR_MANAGER_EMAIL');
```

An admin can be provisioned the same way with role `admin`; this version gives admin the same UI as management. No browser role switch.
4. Copy `.env.example` to `.env.local`, fill in the project URL and publishable (or legacy anon) key from Supabase Connect / API settings. Never use a secret or service-role key.
5. Run `npm install` then `npm run dev`. Open http://localhost:5173. Use `npm run build` to build and `npm run preview` to inspect the build.
6. Clone https://github.com/Mzamor71/Auction-Site and copy these files into the clone (including hidden files, excluding .env.local and node_modules). Commit and push to main.
7. Cloudflare dashboard > Workers & Pages > create Pages project > connect Git > Auction-Site. Select main, React/Vite, build `npm run build`, output `dist`, root repository, Node 22. Add both VITE variables with their real values. Deploy. Set Supabase Authentication Site URL to the actual pages.dev URL and allow localhost:5173 as a redirect for local development.

## Client demonstration
Sign in as manager, create a listing with 2-3 JPG/PNG/WebP photos (max 2 MB each), starting bid and increment. In a private window sign in as customer, open listing, bid and save to watchlist. Verify management sees the bid. Manager can finalize early for demonstration; otherwise any signed-in user can finalize an expired listing. Customer opens Purchases and simulates payment; manager sees it under Purchases. Refresh to verify persistence. Try a bid below minimum and after closing; both should be rejected. Customer must not see other bidders' identities or management controls.

## Limitations
No Stripe, email notifications beyond Supabase Auth, proxy bidding, reserve prices, scheduled finalization, staff creation UI, image compression or editing existing lots yet. Expired lots reject bids server-side but require manual finalization. Two-minute anti-sniping is enabled. Sample lots have placeholders; upload actual images. Staff may close early for demonstration. Public storage is for item photos only. Failed listing creation can leave orphan uploads. Free-tier quotas and inactivity pauses apply. This is not production-ready; add abuse protection, audit logs, scheduled finalization, security review, backups and real payment verification before launch. SQL and hosted integration require testing in your own project.

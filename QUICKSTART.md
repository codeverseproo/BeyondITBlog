# Quick Start - Deploy in 30 Minutes

Follow these exact steps to deploy your blog:

## 1. Supabase Setup (10 min)

```bash
# 1. Go to https://supabase.com and create account
# 2. Create new project: "beyond-it-blog"
# 3. Save your database password!

# 4. In Supabase SQL Editor, run this:
```
Copy entire contents of `supabase/schema.sql` and run it.

```bash
# 5. Create storage bucket:
# - Go to Storage > Create bucket
# - Name: "media"
# - Make it public ✓

# 6. Get your keys from Settings > API:
# - Project URL
# - anon public key
# - service_role key
```

## 2. Local Setup (5 min)

```bash
# Create .env.local file
cat > .env.local << 'EOF'
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-7639947557992763
NEXT_PUBLIC_SITE_URL=http://localhost:3000
EOF

# Install and run
npm install
npm run dev
```

Visit http://localhost:3000

## 3. Create Admin Account (2 min)

```bash
# Go to: http://localhost:3000/auth/login
# Sign up with your email
# Then visit: http://localhost:3000/admin
```

## 4. Deploy to Vercel (10 min)

```bash
# Push to GitHub
git add -A
git commit -m "ready for deployment"
git push origin main

# Go to https://vercel.com
# 1. Import your GitHub repo
# 2. Add these environment variables:
#    - NEXT_PUBLIC_SUPABASE_URL
#    - NEXT_PUBLIC_SUPABASE_ANON_KEY
#    - SUPABASE_SERVICE_ROLE_KEY
#    - NEXT_PUBLIC_ADSENSE_CLIENT_ID
#    - NEXT_PUBLIC_SITE_URL (your vercel URL)
# 3. Click Deploy!
```

## 5. Update Supabase (2 min)

```bash
# In Supabase > Authentication > URL Configuration
# Add your Vercel URL:
# - Site URL: https://your-project.vercel.app
# - Redirect URLs: https://your-project.vercel.app/auth/callback
```

## Done! 🎉

Your blog is live at: `https://your-project.vercel.app`

Admin access: `https://your-project.vercel.app/admin`

---

## Need Help?

See the full deployment-guide.md for detailed troubleshooting.

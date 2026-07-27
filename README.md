# Deploying Cyber Pilot for free on Vercel

This folder is a complete, ready-to-deploy project. Follow these steps exactly.

## What's in this folder
- `public/index.html` — your website (what visitors see)
- `api/chat.js` — your backend (talks to Claude safely, hides your API key)
- `package.json` — tells Vercel this is a project

## Step 1: Put this project on GitHub
1. Go to https://github.com and create a free account if you don't have one.
2. Click "New repository", name it `cyber-pilot`, keep it Public or Private (either works).
3. Upload all the files in this folder to that repository (GitHub's website lets you drag and drop files — look for "uploading an existing file" on the repo page).

## Step 2: Create a Vercel account
1. Go to https://vercel.com and sign up using your GitHub account (this makes step 3 easier).

## Step 3: Import your project
1. On Vercel, click "Add New" → "Project".
2. Select your `cyber-pilot` GitHub repository and click "Import".
3. Leave all settings as default. Do NOT click Deploy yet — first we need to add your API key (next step).

## Step 4: Add your API key secretly
1. In the import screen (or later under Project → Settings → Environment Variables), add:
   - Name: `ANTHROPIC_API_KEY`
   - Value: your actual Claude API key (starts with `sk-ant-...`)
2. Save it. This keeps your key hidden from visitors — it only lives on Vercel's servers.

## Step 5: Deploy
1. Click "Deploy".
2. Wait about a minute. Vercel will give you a live link like `cyber-pilot-yourname.vercel.app`.
3. Open that link — your site is now live and usable by anyone.

## Testing it works
Open your live link, type a question, and hit Send. If you get an error, double check:
- The `ANTHROPIC_API_KEY` environment variable is spelled exactly right in Vercel settings.
- Your Anthropic account has available credit (check https://console.anthropic.com).

## Making changes later
Any time you want to update your site: edit the files in your GitHub repo (or push changes if using git on your computer), and Vercel automatically redeploys the new version within a minute or two. You never need to touch server settings again.

## Costs
- Vercel free tier: enough for a personal project with normal traffic.
- Anthropic API: pay-per-use based on how much people chat with your assistant. Check current pricing at https://www.anthropic.com/pricing before going fully public, and consider setting a spending limit in the Anthropic console.

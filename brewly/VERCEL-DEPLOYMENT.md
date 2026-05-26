# Brewly — Vercel Deployment Guide

This guide explains how to deploy Brewly to Vercel.

## Pre-deployment Checklist

- [ ] All environment variables are set in Vercel dashboard
- [ ] Firebase project is properly configured
- [ ] Build runs locally without errors (`bun run build`)
- [ ] No uncommitted changes in git

## Environment Variables

Before deploying, add these environment variables in your Vercel project settings:

```
VITE_FIREBASE_API_KEY=<your_value>
VITE_FIREBASE_AUTH_DOMAIN=<your_value>
VITE_FIREBASE_PROJECT_ID=<your_value>
VITE_FIREBASE_STORAGE_BUCKET=<your_value>
VITE_FIREBASE_MESSAGING_SENDER_ID=<your_value>
VITE_FIREBASE_APP_ID=<your_value>
VITE_BUSINESS_EMAIL=<your_email>
VITE_LICENSE_SECRET=<your_secret>
```

## Deployment Steps

### 1. Connect to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub/GitLab/Bitbucket repository
4. Select the repo where this code is located

### 2. Configure Project Settings

1. **Framework Preset**: Other (or Custom)
2. **Build Command**: `bun install && bun run build`
3. **Output Directory**: Leave empty (default)
4. **Install Command**: `bun install`

### 3. Add Environment Variables

1. In the Vercel dashboard, go to Settings → Environment Variables
2. Add all the `VITE_*` variables from your `.env` file
3. **Important**: These must be prefixed with `VITE_` for Vite to inject them into the client build

### 4. Deploy

Click "Deploy" and wait for the build to complete.

## Troubleshooting

### Build Fails with Module Not Found

- Ensure all dependencies in `package.json` are correct
- Check that the build command in `vercel.json` is accurate
- Verify Node.js version: Vercel uses Node.js 20 by default

### Server Handler Not Found

- The API handler at `api/index.ts` must exist
- The build output must include `dist/server.cjs`
- Check Vercel logs for detailed error messages

### Static Assets Not Loading

- Verify that `dist/public/` exists after build
- Check Content-Type headers in network tab
- Ensure `.vercelignore` doesn't exclude necessary files

### Firebase Connection Issues

- Confirm Firebase credentials are correctly set as environment variables
- Verify Firestore security rules allow authenticated access
- Check browser console for CORS or authentication errors

## Local Build Test

Before deploying, test the production build locally:

```bash
# Install dependencies
bun install

# Build for production
bun run build

# Verify build output
ls -la dist/
```

The build should create:
- `dist/public/` - Static assets (HTML, CSS, JS)
- `dist/server.cjs` - Server bundle for Node.js

## Post-deployment Verification

1. **Check domain**: Visit your Vercel deployment URL
2. **Test login**: Try logging in with test Firebase credentials
3. **Check console**: Look for errors in browser developer tools
4. **Test API routes**: Ensure Firebase data loads correctly
5. **Mobile test**: Verify PWA works on mobile devices

## Rolling Back

If deployment fails:

1. Go to Vercel dashboard → Deployments
2. Find the last successful deployment
3. Click the three dots menu
4. Select "Promote to Production"

## Need Help?

- Check Vercel logs: Dashboard → Project → Deployments → Click failed deployment
- Review server logs: `api/index.ts` console.error calls
- Test locally: Run `bun run build && bun run preview`

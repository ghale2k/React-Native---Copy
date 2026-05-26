# Vercel Pre-Deployment Checklist

## Before You Deploy

### 1. Verify Local Build
```bash
# Clean and rebuild
rm -rf dist node_modules
bun install
bun run build
```
- ✅ Build completes without errors
- ✅ `dist/public/` exists with static files
- ✅ `dist/server.cjs` exists (server bundle)

### 2. Check Required Files
- ✅ `vercel.json` exists in project root
- ✅ `.vercelignore` exists in project root
- ✅ `.nvmrc` exists (specifies Node v20)
- ✅ `api/index.ts` exists
- ✅ `api/tsconfig.json` exists
- ✅ `package.json` has `@vercel/node` in devDependencies
- ✅ `package.json` has `mime-types` in dependencies

### 3. Environment Configuration
All these values should be set as **Environment Variables** in Vercel Dashboard:

```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
VITE_BUSINESS_EMAIL
VITE_LICENSE_SECRET
```

**Do NOT include these in `vercel.json`** — they should be set in the Vercel UI/CLI.

### 4. Git & Repository
- ✅ Code is committed to Git
- ✅ Repository is pushed to GitHub/GitLab/Bitbucket
- ✅ `.gitignore` includes `node_modules/`, `dist/`, `.env`

### 5. Vercel Setup Steps
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New..." → "Project"
3. Select "Import Git Repository"
4. Find and import your Brewly repository
5. **Framework Preset**: Leave as "Other"
6. **Build Command**: Keep as shown (`bun install && bun run build`)
7. Click "Environment Variables" and add all the `VITE_*` variables
8. Click "Deploy"

### 6. Post-Deployment Verification
After deployment completes:

1. ✅ Visit your Vercel URL - should see login page
2. ✅ Try Firebase login - should connect properly
3. ✅ Open DevTools → Network tab - check for errors
4. ✅ Open DevTools → Console tab - should be mostly error-free
5. ✅ Test on mobile - PWA should work
6. ✅ Check static assets load (CSS, JS, images)

### 7. Debugging If It Fails

**Build Fails:**
- Check Vercel logs in dashboard
- Look for `"error"` or `"failed"` in build output
- Verify all dependencies are in `package.json`

**Server Not Responding:**
- Check `api/index.ts` is in correct location
- Verify `dist/server.cjs` exists in build output
- Check API handler logs in Vercel console

**Static Files Not Loading:**
- Verify `dist/public/` exists
- Check Content-Type headers in Network tab
- Ensure `.vercelignore` doesn't exclude `public/` folder

**Firebase Connection Issues:**
- Confirm env variables are set correctly in Vercel
- Test Firebase config locally with `.env` file
- Check Firestore rules allow authenticated users
- Verify API keys haven't been revoked

## Helpful Resources

- [Vercel Documentation](https://vercel.com/docs)
- [TanStack Start Guide](https://tanstack.com/router/latest)
- [Firebase Configuration](https://firebase.google.com/docs/web/setup)

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| "Cannot find module" errors | Run `bun install` locally and check `package-lock.json` is committed |
| Build takes too long | Vercel timeout is 45 min, but try optimizing dependencies |
| Static files 404 | Check path doesn't include `..`, verify in `dist/public/` |
| Firebase not working | Double-check env variable names (case-sensitive!) |
| API handler not found | Verify `api/index.ts` exists at project root |

## Support

If issues persist:
1. Check the **VERCEL-DEPLOYMENT.md** guide for detailed information
2. Review Vercel build logs in the dashboard
3. Test the build locally: `bun run build`
4. Ensure no uncommitted changes in git

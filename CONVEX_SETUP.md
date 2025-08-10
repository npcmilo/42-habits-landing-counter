# Convex Setup for Counter App

## Important: Read-Only Client Configuration

This application is configured as a **read-only client** that connects to a Convex deployment managed by another application.

### Current Configuration

- **Production URL**: `https://precise-scorpion-246.convex.cloud`
- **Deployment**: This app does NOT deploy functions
- **Functions needed**: `waitlist:getCount` or `waitlist:getWaitlistCount`

### Why This Setup?

Multiple applications share the same Convex database:
1. **Main Application**: Manages the database and deploys all functions
2. **This Counter App**: Only reads data, doesn't deploy functions

### DO NOT Run These Commands

- `npx convex dev` - This will create a separate dev deployment
- `npx convex deploy` - This will overwrite functions from the main app

### Adding the getCount Function to Main Application

The main application needs to add this function to its `convex/waitlist.ts`:

```typescript
export const getCount = query({
  args: {},
  handler: async (ctx) => {
    const waitlistEntries = await ctx.db.query("waitlist").collect();
    return waitlistEntries.length;
  },
});
```

Or if you prefer a more explicit name:

```typescript
export const getWaitlistCount = query({
  args: {},
  handler: async (ctx) => {
    const waitlistEntries = await ctx.db.query("waitlist").collect();
    return waitlistEntries.length;
  },
});
```

### After Adding the Function

1. Deploy from the main application: `npx convex deploy`
2. Update this app's `VITE_CONVEX_COUNT_QUERY` in `.env` if needed
3. The counter will automatically start working

### Testing Connection

To verify the counter can read data:
```bash
# This only works if CONVEX_DEPLOYMENT is temporarily set
CONVEX_DEPLOYMENT=prod:precise-scorpion-246 npx convex run waitlist:getCount
```

### Local Development

For local development of just the frontend:
```bash
npm run dev
```

The app will connect to the production Convex deployment for data.
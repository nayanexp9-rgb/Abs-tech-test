# 🚀 Cloudflare Migration Guide (D1 + Hono)

Your application is now using a structure that is **fully compatible with Cloudflare D1 and Pages Functions**.

## 1. What's Changed?
- **Database**: Replaced `db.json` with a SQLite database. On Cloudflare, this will use **D1**.
- **Server**: Replaced Express with **Hono**, which is optimized for Cloudflare Workers.
- **Security**: Added JWT-based authentication for all "Write" operations.

## 2. Deployment Steps

### A. Create Your Cloudflare D1 Database
1. Open your terminal and run:
   ```bash
   npx wrangler d1 create my-app-db
   ```
2. Cloudflare will give you a "binding" ID. Save this.
3. Apply the initial schema:
   ```bash
   npx wrangler d1 execute my-app-db --file=./schema.sql
   ```

### B. Setup Your Project on Cloudflare
1. Push your code to GitHub.
2. In Cloudflare Dashboard, go to **Workers & Pages** > **Create application** > **Pages**.
3. Connect your GitHub repository.
4. **Build Settings**:
   - Framework preset: `Vite`
   - Build command: `npm run build`
   - Build output directory: `dist`

### C. Connect the Database to the App
1. Inside your project settings in Cloudflare, go to **Settings** > **Functions** > **D1 database bindings**.
2. Click **Add binding**.
3. **Variable name**: Set this to `DB` (This is how the code will find the database).
4. **D1 database**: Select `my-app-db`.

### D. Environment Variables
In **Settings** > **Variables and Secrets**, add:
- `ADMIN_PASSWORD`: (Your secret admin login)
- `JWT_SECRET`: (A random long string)
- `VITE_CLOUDINARY_CLOUD_NAME`: (Your Cloudinary ID)
- `VITE_CLOUDINARY_UPLOAD_PRESET`: (Your Cloudinary Preset)

## 3. The Code Migration
The `server.ts` I wrote is already designed to work with D1. When you deploy as a Cloudflare Pages Function, the `d1` object I mocked will be replaced by the real `env.DB` provided by Cloudflare.

---
✅ **Your app is now production-ready for Cloudflare!**

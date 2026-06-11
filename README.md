# Render Server for Host Activation

This replaces Firebase Cloud Functions with a small Express server.

## Deploy on Render

1. Push this project to GitHub.
2. In Render, create **New Web Service**.
3. Root Directory: `render-server`
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Add environment variables:

   - `FIREBASE_DATABASE_URL`
     `https://activ-d8e9e-default-rtdb.firebaseio.com`

   - `FIREBASE_SERVICE_ACCOUNT_JSON`
     Paste the full JSON from `E:\activ-d8e9e-3b6072f9e0a9.json` on one line.

   - `WAKE_SECRET`
     Any private text, for example `change-this-secret`

## Test

```bash
curl -X POST https://YOUR-RENDER-URL/wake ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer change-this-secret" ^
  -d "{\"hostId\":\"HOST_ID\",\"action\":\"start_service\"}"
```

Render free services sleep after idle time, so first wake request can be slow.

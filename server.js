const express = require("express");
const admin = require("firebase-admin");

const app = express();
app.use(express.json());

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON || "{}");
const databaseURL = process.env.FIREBASE_DATABASE_URL || "https://activ-d8e9e-default-rtdb.firebaseio.com";
const wakeSecret = process.env.WAKE_SECRET || "";

if (!serviceAccount.project_id) {
  throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON env var is missing");
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL
});

app.get("/", (req, res) => {
  res.json({ ok: true, service: "host-activation-render-server" });
});

app.post("/wake", async (req, res) => {
  try {
    if (wakeSecret && req.headers.authorization !== `Bearer ${wakeSecret}`) {
      res.status(401).json({ ok: false, error: "Unauthorized" });
      return;
    }

    const { hostId, action = "start_service" } = req.body || {};
    if (!hostId) {
      res.status(400).json({ ok: false, error: "hostId is required" });
      return;
    }

    const tokenSnapshot = await admin.database().ref(`/hosts/${hostId}/fcmToken`).get();
    const token = tokenSnapshot.val();
    if (!token) {
      res.status(404).json({ ok: false, error: "Host FCM token not found" });
      return;
    }

    const messageId = await admin.messaging().send({
      token,
      data: {
        action,
        hostId
      },
      android: {
        priority: "high",
        directBootOk: true
      }
    });

    res.json({ ok: true, messageId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: error.message });
  }
});

const port = process.env.PORT || 10000;
app.listen(port, () => {
  console.log(`Host activation server listening on ${port}`);
});

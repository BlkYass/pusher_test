const express = require("express");
const Pusher = require("pusher");
const { v4: uuidv4 } = require("uuid");

const app = express();

/* ===============================
   MIDDLEWARE
=================================*/
app.use(express.json()); // IMPORTANT for reading JSON body
app.use(express.static("public"));

/* ===============================
   PUSHER CONFIG
   ⚠️ Make sure you regenerated your secret
=================================*/
const pusher = new Pusher({
  appId: "2116093",
  key: "3938368a66b5f87dd9cf",
  secret: "04bc9d7cf6c750acc9ff",
  cluster: "eu",
  useTLS: true
});

/* ===============================
   CREATE ROOM
=================================*/
app.post("/create-room", (req, res) => {
  const roomCode = uuidv4().slice(0, 6);
  console.log("Room created:", roomCode);
  res.json({ roomCode });
});

/* ===============================
   SEND MESSAGE (WITH FULL DEBUG)
=================================*/
app.post("/send-message", async (req, res) => {
  try {
    const { roomCode, message, user } = req.body;

    console.log("---- Incoming Message ----");
    console.log("Room:", roomCode);
    console.log("User:", user);
    console.log("Message:", message);

    if (!roomCode || !message || !user) {
      console.log("Missing data!");
      return res.status(400).send("Missing fields");
    }

    const response = await pusher.trigger(
      `room-${roomCode}`,
      "new-message",
      { user, message }
    );

    console.log("Pusher SUCCESS:", response);
    console.log("--------------------------");

    res.sendStatus(200);

  } catch (error) {
    console.log("===== PUSHER ERROR =====");
    console.log("Status:", error.status);
    console.log("Message:", error.message);
    console.log("Full Error:", error);
    console.log("========================");

    res.status(500).send("Pusher failed");
  }
});

/* ===============================
   DIRECT DEBUG TEST
   This runs when server starts
=================================*/
(async () => {
  try {
    await pusher.trigger("debug-channel", "debug-event", {
      message: "Server startup test"
    });
    console.log("DIRECT PUSHER TEST SUCCESS ✅");
  } catch (err) {
    console.log("DIRECT PUSHER TEST FAILED ❌");
    console.log(err);
  }
})();

/* ===============================
   START SERVER
=================================*/
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});

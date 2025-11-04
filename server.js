// server.js (for HTTP / Vercel)
import express from "express";
import twilio from "twilio";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(express.json());

// --- Twilio Configuration ---
const client = new twilio(
  process.env.ACCOUNT_SID,
  process.env.AUTH_TOKEN
);
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
const yourPhoneNumber = process.env.YOUR_PHONE_NUMBER;

// --- HTTP Endpoint (instead of CoAP) ---
app.post("/fall-alert", async (req, res) => {
  const payload = req.body || {};
  console.log("Received fall alert:", payload);

  const alertMessage = `Emergency! A fall has been detected. Details: ${JSON.stringify(payload)}`;

  try {
    // Send SMS
    await client.messages.create({
      body: alertMessage,
      from: twilioPhoneNumber,
      to: yourPhoneNumber,
    });

    // Make Voice Call
    const twiml = `<Response><Say voice="alice" language="en-IN">${alertMessage}</Say></Response>`;
    await client.calls.create({
      twiml,
      from: twilioPhoneNumber,
      to: yourPhoneNumber,
    });

    res.status(200).send("Alert received and processed.");
  } catch (err) {
    console.error("Twilio error:", err.message);
    res.status(500).send("Error sending alert.");
  }
});

// --- Start locally ---
if (process.env.NODE_ENV !== "production") {
  app.listen(3000, () => console.log("Server running on http://localhost:3000"));
}

export default app;

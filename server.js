import coap from "coap";
import twilio from "twilio";

import dotenv from "dotenv";
dotenv.config();

// --- START: Twilio Configuration ---
const accountSid = process.env.ACCOUNT_SID;
const authToken = process.env.AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
const yourPhoneNumber = process.env.YOUR_PHONE_NUMBER;

if (!accountSid || !authToken || !twilioPhoneNumber || !yourPhoneNumber) {
    console.error("ERROR: Missing Twilio environment variables.");
    process.exit(1);
}

const client = new twilio(accountSid, authToken);
// --- END: Twilio Configuration ---


// --- START: CoAP Server Logic ---
const server = coap.createServer();

server.on("request", (req, res) => {
    console.log(`Received CoAP request from ${req.rsinfo.address}`);
    console.log(`Method: ${req.method}`);
    console.log(`URL: ${req.url}`);

    // Check for PUT request to /fall-alert
    if (req.method === "PUT" && req.url === "/fall-alert") {
        const payload = req.payload.toString();
        console.log(`Payload: ${payload}`);

        // --- Custom Message ---
        const alertMessage = `Emergency! A fall has been detected. Please check immediately. Payload: ${payload}`;
        
        // Send SMS (optional)
        console.log("Sending SMS...");
        sendSms(alertMessage);

        // Make a voice call
        console.log("Making voice call...");
        makeVoiceCall(alertMessage);

        // Respond to ESP32
        res.code = "2.05"; // Success
        res.end("Alert Received by Server");
    } else {
        res.code = "4.04";
        res.end("Not Found");
    }
});

// --- Helper function: Send SMS ---
function sendSms(messageBody) {
    console.log(`Sending SMS to ${yourPhoneNumber}...`);
    client.messages
        .create({
            body: messageBody,
            from: twilioPhoneNumber,
            to: yourPhoneNumber,
        })
        .then((message) => console.log(`SMS sent! SID: ${message.sid}`))
        .catch((err) => console.error("Twilio SMS Error:", err.message));
}

// --- Helper function: Make Voice Call ---
function makeVoiceCall(messageBody) {
    console.log(`Calling ${yourPhoneNumber}...`);

    // Use TwiML (Twilio XML instructions) to tell Twilio what to say
    const twiml = `<Response>
        <Say voice="alice" language="en-IN">${messageBody}</Say>
    </Response>`;

    client.calls
        .create({
            twiml: twiml,
            from: twilioPhoneNumber,
            to: yourPhoneNumber,
        })
        .then((call) => console.log(`Call initiated! SID: ${call.sid}`))
        .catch((err) => console.error("Twilio Call Error:", err.message));
}

// --- Start CoAP Server ---
server.listen(() => {
    console.log("CoAP server started on port 5683");
    console.log("Listening for PUT requests on /fall-alert");
});

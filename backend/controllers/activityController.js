const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const trackActivity = async (req, res) => {
  try {
    const { event, page } = req.body;

    const allowedEvents = ["page_view", "app_install"];

    if (!allowedEvents.includes(event)) {
      return res.status(400).json({
        success: false,
        message: "Invalid activity event.",
      });
    }

    if (
      !process.env.SMTP_USER ||
      !process.env.SMTP_PASS ||
      !process.env.FEEDBACK_EMAIL
    ) {
      return res.status(500).json({
        success: false,
        message: "Email service is not configured.",
      });
    }

    const user = req.user || null;

    const visitorName = user?.name || "Anonymous Visitor";
    const visitorEmail = user?.email || "Not available";

    const activityTitle =
      event === "app_install"
        ? "New App Installation"
        : "New Website Visit";

    const subject =
      event === "app_install"
        ? "[INKBLOOM] New App Installation"
        : "[INKBLOOM] New Website Visit";

    const browserInfo =
      req.headers["user-agent"] || "Unknown";

    const referrer =
      req.headers.referer || "Direct Visit";

    const visitorIP =
      req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
      req.socket.remoteAddress ||
      "Unavailable";

    const timestamp = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
    });

    const message = `
INKBLOOM - ${activityTitle}

VISITOR DETAILS
------------------------------
Name: ${visitorName}
Email: ${visitorEmail}
User Type: ${user ? "Registered User" : "Anonymous Visitor"}

ACTIVITY DETAILS
------------------------------
Event: ${event}
Page: ${page || "/"}
Date & Time: ${timestamp}
IP Address: ${visitorIP}
Referrer: ${referrer}

DEVICE DETAILS
------------------------------
Browser / Device:
${browserInfo}

--------------------------------
INKBLOOM ACTIVITY NOTIFICATION
`;

    await transporter.sendMail({
      from: `"INKBLOOM Notifications" <${process.env.SMTP_USER}>`,
      to: process.env.FEEDBACK_EMAIL,
      subject,
      text: message,
    });

    return res.status(200).json({
      success: true,
      message: "Activity notification sent successfully.",
    });
  } catch (error) {
    console.error("Activity Tracking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send activity notification.",
    });
  }
};

module.exports = { trackActivity };
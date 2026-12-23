const nodemailer = require("nodemailer");

const submitFeedback = async (req, res) => {
  try {
    const { type, name, email, subject, message } = req.body;

    // Validation
    if (!name || !email || !subject || !message || !type) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields."
      });
    }

    const allowedTypes = [
      "General Query",
      "Feedback",
      "Bug Report"
    ];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message type."
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    if (
      name.length > 100 ||
      subject.length > 150 ||
      message.length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Input exceeds the allowed length."
      });
    }

    if (
      !process.env.SMTP_USER ||
      !process.env.SMTP_PASS ||
      !process.env.FEEDBACK_EMAIL
    ) {
      return res.status(500).json({
        success: false,
        message: "Email service is not configured."
      });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
const timestamp = new Date().toLocaleString("en-IN", {
  timeZone: "Asia/Kolkata"
});
    await transporter.sendMail({
      from: `"INKBLOOM Feedback" <${process.env.SMTP_USER}>`,
      to: process.env.FEEDBACK_EMAIL,
      replyTo: email,
      subject: `[INKBLOOM ${type}] ${subject}`,
  text: `
INKBLOOM - NEW MESSAGE

Type: ${type}
Name: ${name}
Email: ${email}
Subject: ${subject}

Date & Time: ${timestamp}

Message:
${message}

--------------------------------
INKBLOOM FEEDBACK NOTIFICATION
`
    });

    return res.status(200).json({
      success: true,
      message: "Your message has been sent successfully!"
    });

  } catch (error) {
    console.error("Feedback Email Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send your message. Please try again later."
    });
  }
};

module.exports = { submitFeedback };
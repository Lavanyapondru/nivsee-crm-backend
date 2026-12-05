
const nodemailer = require("nodemailer");

// Create email transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.AUTH_EMAIL,
    pass: process.env.AUTH_PASS,
  },
});

// Send email function
const sendMail = async (userEmail, emailSubject, emailBody) => {
  try {
    const mailOptions = {
      from: process.env.AUTH_EMAIL,
      to: userEmail,
      subject: emailSubject,
      text: emailBody,
    };

    // Wait until email sending completes
    const info = await transporter.sendMail(mailOptions);

    console.log("Email sent successfully:", info.messageId);

    return info;
  } catch (error) {
    console.error("Email sending failed:", error.message);
    throw error;
  }
};

// Export function
module.exports = { sendMail };

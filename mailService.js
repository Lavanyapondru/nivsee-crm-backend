
const nodemailer = require("nodemailer");
require("dotenv").config();

// Create Nodemailer transporter
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.AUTH_EMAIL,
        pass: process.env.AUTH_PASS
    }
});

// Verify SMTP connection
transporter.verify((error, success) => {
    if (error) {
        console.error("SMTP Connection Error:", error.message);
    } else {
        console.log("SMTP Server is ready:", success);
    }
});

// Reusable email sending function

const sendMail = async (
    userEmail,
    emailSubject,
    emailBody,
    emailHtml = null,
    attachments = []
) => {
    try {
        const mailOptions = {
            from: process.env.AUTH_EMAIL,
            to: userEmail,
            subject: emailSubject,
            text: emailBody,
            attachments
        };

        if (emailHtml) {
            mailOptions.html = emailHtml;
        }

        const info = await transporter.sendMail(mailOptions);

        console.log("Email sent successfully:", info.messageId);

        return info;

    } catch (error) {
        console.error("Email sending failed:", error);
        throw error;
    }
};


module.exports = { sendMail };

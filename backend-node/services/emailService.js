
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

async function sendPasswordResetEmail(email, resetUrl) {
    if (
        !process.env.SMTP_HOST ||
        !process.env.SMTP_USER ||
        !process.env.SMTP_PASS
    ) {
        throw new Error("Email service is not configured.");
    }

    await transporter.sendMail({
        from: `"SpendWise" <${process.env.SMTP_USER}>`,
        to: email,
        subject: "Reset your SpendWise password",
        text: `
We received a request to reset your SpendWise password.

Use the link below to choose a new password:

${resetUrl}

This link expires in 30 minutes and can only be used once.

If you did not request this, you can safely ignore this email.
        `,
        html: `
<div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto; padding: 28px; color: #172033;">
    <h2 style="color: #159b73;">Reset your SpendWise password</h2>
    <p>We received a request to reset your SpendWise password.</p>
    <p>Click below to choose a new password:</p>
    <p style="margin: 28px 0;">
        <a href="${resetUrl}"
           style="background: #159b73; color: white; padding: 12px 22px; text-decoration: none; border-radius: 6px;">
            Reset Password
        </a>
    </p>
    <p>This link expires in 30 minutes and can only be used once.</p>
    <p>If you did not request this, you can safely ignore this email.</p>
    <hr style="border: 0; border-top: 1px solid #ddd; margin-top: 28px;">
    <p style="font-size: 12px; color: #777;">SpendWise — Your friendly finance companion</p>
</div>
        `
    });
}

module.exports = { sendPasswordResetEmail };

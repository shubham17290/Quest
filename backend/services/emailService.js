const axios = require("axios");

function getEmailConfig() {
  return {
    provider: process.env.EMAIL_PROVIDER || "",
    from: process.env.EMAIL_FROM || process.env.SMTP_FROM || "",
    frontendUrl: process.env.FRONTEND_URL || process.env.APP_URL || "http://localhost:8080",
    resendApiKey: process.env.RESEND_API_KEY || "",
    smtpHost: process.env.SMTP_HOST || "",
    smtpPort: process.env.SMTP_PORT || "",
    smtpUser: process.env.SMTP_USER || "",
    smtpPass: process.env.SMTP_PASS || "",
  };
}

function isEmailConfigured() {
  const cfg = getEmailConfig();
  if (cfg.resendApiKey && cfg.from) return true;
  if (cfg.smtpHost && cfg.smtpUser && cfg.smtpPass && cfg.from) return true;
  return false;
}

async function sendEmail({ to, subject, text, html }) {
  const cfg = getEmailConfig();

  if (cfg.resendApiKey && cfg.from) {
    await axios.post(
      "https://api.resend.com/emails",
      { from: cfg.from, to, subject, text, html },
      {
        headers: {
          Authorization: `Bearer ${cfg.resendApiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 10000,
      }
    );
    return { delivered: true, provider: "resend" };
  }

  if (cfg.smtpHost && cfg.smtpUser && cfg.smtpPass && cfg.from) {
    let nodemailer;
    try {
      nodemailer = require("nodemailer");
    } catch (err) {
      const e = new Error("SMTP is configured but nodemailer is not installed");
      e.code = "EMAIL_PROVIDER_MISSING_DEP";
      throw e;
    }
    const transporter = nodemailer.createTransport({
      host: cfg.smtpHost,
      port: Number(cfg.smtpPort) || 587,
      secure: String(cfg.smtpPort) === "465",
      auth: { user: cfg.smtpUser, pass: cfg.smtpPass },
    });
    await transporter.sendMail({ from: cfg.from, to, subject, text, html });
    return { delivered: true, provider: "smtp" };
  }

  const e = new Error("Email service is not configured");
  e.code = "EMAIL_NOT_CONFIGURED";
  throw e;
}

async function sendPasswordResetEmail({ to, resetUrl, expiresInMinutes }) {
  const subject = "Reset your StudySync password";
  const text = [
    "You requested a password reset for your StudySync account.",
    "",
    `Reset your password using this link (valid for ${expiresInMinutes} minutes):`,
    resetUrl,
    "",
    "If you did not request this, you can ignore this email.",
  ].join("\n");
  const html = `
    <p>You requested a password reset for your StudySync account.</p>
    <p><a href="${resetUrl}">Reset your password</a></p>
    <p>This link is valid for ${expiresInMinutes} minutes and can be used only once.</p>
    <p>If you did not request this, you can ignore this email.</p>
  `;
  return sendEmail({ to, subject, text, html });
}

module.exports = {
  getEmailConfig,
  isEmailConfigured,
  sendEmail,
  sendPasswordResetEmail,
};

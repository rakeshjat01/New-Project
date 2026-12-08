import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendMail({ to, subject, html, text }) {
  return transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html,
  });
}

export async function sendRegistrationOtpEmail(toEmail, otp, name = "") {
  const greeting = name ? `Hi ${name},` : "Hi,";

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: toEmail,
    subject: "Your Registration OTP Code",
    html: `
      <p>${greeting}</p>
      <p>Your OTP for account registration is:</p>
      <h2 style="letter-spacing: 4px;">${otp}</h2>
      <p>This OTP is valid for 10 minutes. Do not share it with anyone.</p>
    `,
  });
}

export async function sendPasswordUpdateOtpEmail(toEmail, otp, name = "") {
  const greeting = name ? `Hi ${name},` : "Hi,";

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: toEmail,
    subject: "OTP to Update Your Password",
    html: `
      <p>${greeting}</p>
      <p>Use the following OTP to update your password:</p>
      <h2 style="letter-spacing: 4px;">${otp}</h2>
      <p>This OTP is valid for 10 minutes. If you did not request this, please ignore this email.</p>
    `,
  });
}

export const MailerUtil = {
  sendMail,
  sendRegistrationOtpEmail,
  sendPasswordUpdateOtpEmail,
};
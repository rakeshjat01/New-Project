import nodemailer from "nodemailer";

const port = Number(process.env.SMTP_PORT || 587);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port,
  secure: port === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendLeadWelcomeEmail({ to }) {
  const senderName = process.env.SENDER_NAME || "Team";
  const companyName = process.env.COMPANY_NAME || "Our Company";
  const contactDetails =
    process.env.COMPANY_CONTACT || process.env.SMTP_USER || "";

  const subject = "Thank You for Your Enquiry";

  const textBody = `Dear Sir/Madam,

Thank you for your enquiry and for showing interest in our products/services.

We appreciate the opportunity to assist you. We have received your enquiry and will get back to you shortly with the relevant details.

Please feel free to contact us if you need any further information.

We look forward to doing business with you.

Best regards,
${senderName}
${companyName}
${contactDetails}`;

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222;">
      <p>Dear Sir/Madam,</p>
      <p>Thank you for your enquiry and for showing interest in our products/services.</p>
      <p>We appreciate the opportunity to assist you. We have received your enquiry and will get back to you shortly with the relevant details.</p>
      <p>Please feel free to contact us if you need any further information.</p>
      <p>We look forward to doing business with you.</p>
      <p style="margin-top: 20px;">
        Best regards,<br/>
        <strong>${senderName}</strong><br/>
        ${companyName}<br/>
        ${contactDetails}
      </p>
    </div>
  `;

  return transporter.sendMail({
    from: `"${companyName}" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text: textBody,
    html: htmlBody,
  });
}
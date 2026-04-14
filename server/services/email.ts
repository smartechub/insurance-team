import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || "your-email@gmail.com",
    pass: process.env.SMTP_PASS || "your-app-password",
  },
});

export const sendEmail = async (to: string, subject: string, html: string) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || "Insurance Tracker <noreply@insurance.com>",
      to,
      subject,
      html,
    });

    console.log("Email sent: %s", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Email error:", error);
    return { success: false, error: error.message };
  }
};

export const sendPolicyUpdateEmail = async (
  email: string,
  policyId: string,
  clientName: string,
  oldStatus: string,
  newStatus: string
) => {
  const subject = `Policy Status Update - ${policyId}`;
  const html = `
    <h2>Policy Status Update</h2>
    <p>Dear ${clientName},</p>
    <p>Your life insurance policy status has been updated:</p>
    <ul>
      <li><strong>Policy ID:</strong> ${policyId}</li>
      <li><strong>Previous Status:</strong> ${oldStatus}</li>
      <li><strong>New Status:</strong> ${newStatus}</li>
    </ul>
    <p>If you have any questions, please contact our support team.</p>
    <p>Best regards,<br>Insurance Tracker Team</p>
  `;

  return sendEmail(email, subject, html);
};

export const sendClaimUpdateEmail = async (
  email: string,
  claimId: string,
  patientName: string,
  oldStatus: string,
  newStatus: string
) => {
  const subject = `Claim Status Update - ${claimId}`;
  const html = `
    <h2>Claim Status Update</h2>
    <p>Dear ${patientName},</p>
    <p>Your hospicase claim status has been updated:</p>
    <ul>
      <li><strong>Claim ID:</strong> ${claimId}</li>
      <li><strong>Previous Status:</strong> ${oldStatus}</li>
      <li><strong>New Status:</strong> ${newStatus}</li>
    </ul>
    <p>If you have any questions, please contact our support team.</p>
    <p>Best regards,<br>Insurance Tracker Team</p>
  `;

  return sendEmail(email, subject, html);
};

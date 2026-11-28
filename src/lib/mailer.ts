import nodemailer from "nodemailer";
import { OrderAddressSnapshot } from "@/db/schema";

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  );
}

function createTransporter() {
  const port = Number(process.env.SMTP_PORT || 465);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

export async function sendOtpEmail(
  toEmail: string,
  otp: string,
  name?: string
) {
  const transporter = createTransporter();
  const from =
    process.env.EMAIL_FROM || `Aza Fashions <${process.env.SMTP_USER}>`;

  await transporter.sendMail({
    from,
    to: toEmail,
    subject: "Your Aza Fashions Verification Code",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #ececec; background: #ffffff;">
        <div style="background: #fbf4f0; padding: 24px 32px; border-bottom: 1px solid #f0dfd5;">
          <span style="font-size: 28px; color: #b5451b; font-weight: 500; letter-spacing: -0.5px;">aza</span>
          <p style="margin: 6px 0 0; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #666666;">
            Account Verification
          </p>
        </div>
        <div style="padding: 32px;">
          <p style="font-size: 14px; color: #333333; margin: 0 0 16px;">
            Hello ${name || "Valued Patron"},
          </p>
          <p style="font-size: 13px; color: #555555; line-height: 1.6; margin: 0 0 24px;">
            Please use the 6-digit verification code below to verify your email and mobile number before completing your order:
          </p>
          <div style="background: #faf8f5; border: 1px solid #e5e5e5; padding: 18px; text-align: center; margin-bottom: 24px;">
            <span style="font-size: 28px; letter-spacing: 8px; font-weight: 600; color: #b5451b;">
              ${otp}
            </span>
          </div>
          <p style="font-size: 12px; color: #777777; margin: 0;">
            This code expires in 10 minutes. If you did not request this code, please ignore this email.
          </p>
        </div>
      </div>
    `,
  });
}

export async function sendOrderConfirmationEmail(
  toEmail: string,
  orderNumber: string,
  title: string,
  designer: string,
  totalInr: number,
  name?: string,
  shippingAddress?: OrderAddressSnapshot,
  billingAddress?: OrderAddressSnapshot
) {
  const transporter = createTransporter();
  const from =
    process.env.EMAIL_FROM || `Aza Fashions <${process.env.SMTP_USER}>`;

  const formatAddr = (a?: OrderAddressSnapshot) =>
    a
      ? `${a.fullName}<br/>${a.line1}, ${a.city} ${a.state} ${a.pincode}<br/>Phone: ${a.phone}`
      : "—";

  await transporter.sendMail({
    from,
    to: toEmail,
    subject: `Order Confirmed #${orderNumber} — Aza Fashions`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #ececec; background: #ffffff;">
        <div style="background: #fbf4f0; padding: 24px 32px; border-bottom: 1px solid #f0dfd5;">
          <span style="font-size: 28px; color: #b5451b; font-weight: 500;">aza</span>
          <p style="margin: 6px 0 0; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #2e5a44;">
            Order Confirmed • #${orderNumber}
          </p>
        </div>
        <div style="padding: 32px;">
          <p style="font-size: 14px; color: #333333; margin: 0 0 12px;">
            Thank you, ${name || "Valued Patron"}!
          </p>
          <p style="font-size: 13px; color: #555555; line-height: 1.6; margin: 0 0 20px;">
            Your couture order has been received and sent to our atelier concierge.
          </p>
          <div style="background: #faf8f5; border: 1px solid #e5e5e5; padding: 16px; font-size: 13px; color: #333333; margin-bottom: 20px;">
            <p style="margin: 0 0 6px;"><strong>Designer:</strong> ${designer}</p>
            <p style="margin: 0 0 6px;"><strong>Piece:</strong> ${title}</p>
            <p style="margin: 0;"><strong>Total:</strong> ₹${totalInr.toLocaleString("en-IN")}</p>
          </div>
          <div style="display: flex; gap: 16px; font-size: 12px; color: #444444;">
            <div style="flex: 1; border: 1px solid #ececec; padding: 12px;">
              <strong style="display: block; font-size: 10px; text-transform: uppercase; color: #b5451b; margin-bottom: 6px;">Shipping Address</strong>
              ${formatAddr(shippingAddress)}
            </div>
            <div style="flex: 1; border: 1px solid #ececec; padding: 12px;">
              <strong style="display: block; font-size: 10px; text-transform: uppercase; color: #555555; margin-bottom: 6px;">Billing Address</strong>
              ${formatAddr(billingAddress)}
            </div>
          </div>
        </div>
      </div>
    `,
  });
}

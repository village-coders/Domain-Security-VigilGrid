async function sendEmailViaResend(params: {
  to: string;
  subject: string;
  html: string;
  fallbackLog: string;
}): Promise<{ delivered: boolean; provider: "resend" | "console" }> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.EMAIL_FROM?.trim() ||
    "Access Guards Security <onboarding@resend.dev>";

  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [params.to],
          subject: params.subject,
          html: params.html,
        }),
      });

      if (res.ok) {
        return { delivered: true, provider: "resend" };
      }
      console.error("Resend email error:", await res.text());
    } catch (err) {
      console.error("Resend request failed:", err);
    }
  }

  console.info(params.fallbackLog);
  return { delivered: false, provider: "console" };
}

export async function sendPasswordResetEmail(params: {
  to: string;
  name: string;
  resetUrl: string;
}) {
  return sendEmailViaResend({
    to: params.to,
    subject: "Reset your Access Guards password",
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #0b0f17;">
        <h2 style="margin: 0 0 12px;">Password Reset Request</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #475569;">
          Hi ${params.name}, we received a request to reset the password for your Access Guards account.
        </p>
        <p style="margin: 24px 0;">
          <a href="${params.resetUrl}" style="display: inline-block; background: #0b0f17; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: bold; font-size: 13px;">
            Reset Password
          </a>
        </p>
        <p style="font-size: 12px; color: #64748b;">
          This link expires in 30 minutes and can only be used once. If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
    fallbackLog: `[Access Guards Password Reset] To: ${params.to} | Link: ${params.resetUrl}`,
  });
}

export async function sendVerificationCodeEmail(params: {
  to: string;
  name: string;
  code: string;
}) {
  return sendEmailViaResend({
    to: params.to,
    subject: `${params.code} is your Access Guards verification code`,
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #0b0f17;">
        <h2 style="margin: 0 0 10px;">Verify your email address</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #475569;">
          Hi ${params.name}, enter the 6-digit verification code below to activate your Access Guards workspace:
        </p>
        <div style="margin: 24px 0; padding: 18px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; text-align: center;">
          <span style="font-family: monospace; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #0b0f17;">
            ${params.code}
          </span>
        </div>
        <p style="font-size: 12px; color: #64748b;">
          This code expires in 15 minutes. You must verify your email before signing in.
        </p>
      </div>
    `,
    fallbackLog: `[Access Guards Email Verification] To: ${params.to} | Code: ${params.code}`,
  });
}

export async function sendLoginAlertEmail(params: {
  to: string;
  name: string;
  ipAddress: string;
  location: string;
  device: string;
  timestamp: string;
}) {
  return sendEmailViaResend({
    to: params.to,
    subject: "New sign-in to your Access Guards account",
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #0b0f17;">
        <h2 style="margin: 0 0 10px;">New Account Sign-In Detected</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #475569;">
          Hi ${params.name}, your Access Guards account was just accessed. Here are the sign-in details:
        </p>
        <div style="margin: 20px 0; padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 13px; line-height: 1.7;">
          <div><strong>Time:</strong> ${params.timestamp}</div>
          <div><strong>IP Address:</strong> ${params.ipAddress}</div>
          <div><strong>Location:</strong> ${params.location}</div>
          <div><strong>Device:</strong> ${params.device}</div>
        </div>
        <p style="font-size: 12px; color: #64748b;">
          If this was you, no action is needed. If you do not recognize this sign-in, change your password immediately and enable Two-Factor Authentication in Account Settings.
        </p>
      </div>
    `,
    fallbackLog: `[Access Guards Login Alert] To: ${params.to} | IP: ${params.ipAddress} | Location: ${params.location}`,
  });
}

export async function sendAdminTicketNotificationEmail(params: {
  to: string[];
  event: "created" | "client_reply";
  ticketNumber: string;
  subject: string;
  category: string;
  priority: string;
  requesterName: string;
  requesterEmail: string;
  message: string;
}) {
  const recipients = Array.from(
    new Set(params.to.map((e) => e.trim().toLowerCase()).filter(Boolean))
  );
  if (recipients.length === 0) {
    return { delivered: false, provider: "console" as const };
  }

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "") ||
    "http://localhost:3000";
  const adminUrl = `${appUrl}/admin`;
  const heading =
    params.event === "created"
      ? `New Support Ticket: ${params.ticketNumber}`
      : `Client Replied on ${params.ticketNumber}`;

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0b0f17;">
      <h2 style="margin: 0 0 10px;">${heading}</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #475569;">
        <strong>${params.requesterName}</strong> (${params.requesterEmail}) ${
          params.event === "created"
            ? "opened a new support ticket"
            : "posted a new reply"
        }:
      </p>
      <div style="margin: 16px 0; padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 13px; line-height: 1.7;">
        <div><strong>Ticket:</strong> ${params.ticketNumber}</div>
        <div><strong>Subject:</strong> ${params.subject}</div>
        <div><strong>Category:</strong> ${params.category} · <strong>Priority:</strong> ${params.priority.toUpperCase()}</div>
      </div>
      <div style="margin: 16px 0; padding: 14px; background: #ffffff; border-left: 3px solid #047857; font-size: 13px; line-height: 1.6; color: #0b0f17; white-space: pre-wrap;">${params.message}</div>
      <p style="margin: 22px 0;">
        <a href="${adminUrl}" style="display: inline-block; background: #0b0f17; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: bold; font-size: 13px;">
          Open Admin Support Desk
        </a>
      </p>
    </div>
  `;

  const results = await Promise.all(
    recipients.map((email) =>
      sendEmailViaResend({
        to: email,
        subject: `[Access Guards Support] ${heading} — ${params.subject}`,
        html,
        fallbackLog: `[Access Guards Admin Ticket Alert] To: ${email} | ${heading} | From: ${params.requesterEmail} | ${params.message.slice(0, 140)}`,
      })
    )
  );

  return results[0];
}

export async function sendClientTicketReplyEmail(params: {
  to: string;
  requesterName: string;
  ticketNumber: string;
  subject: string;
  adminName: string;
  replyBody: string;
}) {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "") ||
    "http://localhost:3000";
  const supportUrl = `${appUrl}/dashboard/support`;

  return sendEmailViaResend({
    to: params.to,
    subject: `[${params.ticketNumber}] New reply from Access Guards Support`,
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0b0f17;">
        <h2 style="margin: 0 0 10px;">New Reply on Ticket ${params.ticketNumber}</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #475569;">
          Hi ${params.requesterName}, <strong>${params.adminName}</strong> replied to your support ticket (<strong>${params.subject}</strong>):
        </p>
        <div style="margin: 16px 0; padding: 14px; background: #f8fafc; border-left: 3px solid #047857; font-size: 13px; line-height: 1.6; color: #0b0f17; white-space: pre-wrap;">${params.replyBody}</div>
        <p style="margin: 22px 0;">
          <a href="${supportUrl}" style="display: inline-block; background: #0b0f17; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: bold; font-size: 13px;">
            Reply in Dashboard
          </a>
        </p>
      </div>
    `,
    fallbackLog: `[Access Guards Client Ticket Reply] To: ${params.to} | Ticket: ${params.ticketNumber} | Admin: ${params.adminName}`,
  });
}

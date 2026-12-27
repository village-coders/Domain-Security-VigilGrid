export async function sendPasswordResetEmail(params: {
  to: string;
  name: string;
  resetUrl: string;
}): Promise<{ delivered: boolean; provider: "resend" | "console" }> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.EMAIL_FROM?.trim() || "AccessGuard Security <onboarding@resend.dev>";

  if (resendKey) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [params.to],
        subject: "Reset your AccessGuard password",
        html: `
          <div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #0b0f17;">
            <h2 style="margin: 0 0 12px;">Password Reset Request</h2>
            <p style="font-size: 14px; line-height: 1.6; color: #475569;">
              Hi ${params.name}, we received a request to reset the password for your AccessGuard operator account.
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
      }),
    });

    if (res.ok) {
      return { delivered: true, provider: "resend" };
    }
    console.error("Resend email error:", await res.text());
  }

  console.info(
    `[AccessGuard Password Reset] To: ${params.to} | Link: ${params.resetUrl}`
  );
  return { delivered: false, provider: "console" };
}

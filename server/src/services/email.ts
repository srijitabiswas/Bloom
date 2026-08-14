import nodemailer from 'nodemailer';

const smtpConfigured = Boolean(
  process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS,
);

const transporter = smtpConfigured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

interface SendMailInput {
  to: string;
  subject: string;
  html: string;
}

/**
 * Best-effort send: failures are logged, not thrown. The state change that
 * matters (account created, reset token stored) has already succeeded by the
 * time this is called — email delivery shouldn't be able to fail a request
 * that otherwise worked. Without SMTP configured, this logs the email to the
 * console instead, so register/verify/reset all work with zero setup.
 */
export async function sendMail({ to, subject, html }: SendMailInput): Promise<void> {
  if (!transporter) {
    console.log(
      `\n[email:dev] No SMTP configured — logging instead of sending.\n  To: ${to}\n  Subject: ${subject}\n  ${html}\n`,
    );
    return;
  }

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM ?? 'Bloom <hello@bloom.app>',
      to,
      subject,
      html,
    });
  } catch (error) {
    console.error('[email] Failed to send:', error instanceof Error ? error.message : error);
  }
}

export function verificationEmail(name: string, verifyUrl: string): { subject: string; html: string } {
  return {
    subject: 'Verify your Bloom account',
    html: `<p>Hi ${name},</p><p>Welcome to Bloom. Verify your email to get started:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p>`,
  };
}

export function passwordResetEmail(name: string, resetUrl: string): { subject: string; html: string } {
  return {
    subject: 'Reset your Bloom password',
    html: `<p>Hi ${name},</p><p>Use the link below to reset your password. It expires in 1 hour.</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
  };
}

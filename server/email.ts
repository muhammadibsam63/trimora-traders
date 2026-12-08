/**
 * Transactional email adapter. Only reports success when the provider actually
 * accepted the message; otherwise the caller surfaces the failure honestly.
 */
export interface EmailMessage {
  to: string
  subject: string
  html: string
  text?: string
}

export interface EmailResult {
  sent: boolean
  provider: string
  error?: string
}

export function emailConfigured(): boolean {
  return Boolean((process.env.RESEND_API_KEY || '').trim() && (process.env.EMAIL_FROM || '').trim())
}

export async function sendEmail(message: EmailMessage): Promise<EmailResult> {
  const key = (process.env.RESEND_API_KEY || '').trim()
  const from = (process.env.EMAIL_FROM || '').trim()
  if (!key || !from) {
    return { sent: false, provider: 'none', error: 'Transactional email is not configured (RESEND_API_KEY, EMAIL_FROM).' }
  }
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from, to: [message.to], subject: message.subject, html: message.html, text: message.text }),
    })
    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      return { sent: false, provider: 'resend', error: `Provider rejected the message (${response.status}) ${detail.slice(0, 200)}` }
    }
    return { sent: true, provider: 'resend' }
  } catch (error) {
    return { sent: false, provider: 'resend', error: error instanceof Error ? error.message : 'Network error' }
  }
}

export const wrapEmail = (heading: string, body: string, cta?: { label: string; href: string }) => `
  <div style="background:#0A0A09;padding:40px 20px;font-family:Helvetica,Arial,sans-serif;color:#F5F0E7">
    <div style="max-width:560px;margin:0 auto;border:1px solid rgba(255,255,255,0.12);padding:36px">
      <p style="letter-spacing:.34em;font-size:11px;color:#D6B36A;margin:0 0 24px">TRIMORA TRADERS</p>
      <h1 style="font-family:Georgia,serif;font-size:26px;font-weight:400;margin:0 0 18px">${heading}</h1>
      <div style="font-size:14px;line-height:1.75;color:#C9C3B8">${body}</div>
      ${
        cta
          ? `<p style="margin:28px 0 0"><a href="${cta.href}" style="background:#D6B36A;color:#0A0A09;padding:12px 22px;text-decoration:none;font-size:13px;letter-spacing:.08em">${cta.label}</a></p>`
          : ''
      }
      <p style="margin:32px 0 0;font-size:11px;color:#8A8377">TRIMORA TRADERS · Pakistan · This is an automated message.</p>
    </div>
  </div>
`

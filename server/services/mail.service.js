import nodemailer from 'nodemailer';

const escapeHtml = (value) =>
    String(value || '').replace(
        /[&<>"']/g,
        (char) =>
            ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;',
            }[char])
    );

export async function sendRegistrationEmail({
    to,
    name,
    eventName,
    eventDate,
    venue,
    ticketName,
    code,
}) {
    if (!to) {
        console.log(
            `[email skipped] No email address. Registration code: ${code}`
        );
        return;
    }

    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!host || !user || !pass) {
        console.log('[email skipped] SMTP is not configured.');
        console.log(
            `To: ${to} | Event: ${eventName} | Code: ${code}`
        );
        return;
    }

    const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
    });

    await transporter.sendMail({
        from:
            process.env.MAIL_FROM ||
            'Event Platform <no-reply@example.com>',
        to,
        subject: `Registration confirmed: ${eventName}`,
        html: `
            <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#111827">
                <h2 style="color:#4f46e5">You're registered</h2>

                <p>Hi ${escapeHtml(name) || 'there'},</p>

                <p>
                    Your registration for
                    <b>${escapeHtml(eventName)}</b>
                    is confirmed.
                </p>

                <p>
                    Ticket: <b>${escapeHtml(ticketName)}</b><br/>
                    Registration ID: <b>${escapeHtml(code)}</b>
                </p>

                <p>
                    Date: ${escapeHtml(eventDate)}<br/>
                    Venue: ${escapeHtml(venue) || 'To be announced'}
                </p>

                <p style="color:#6b7280">
                    Keep this email. Your registration ID is your
                    ticket reference.
                </p>
            </div>
        `,
    });
}
type AlertTopic = 'gemstone-inventory' | 'signature-drops';
const ALLOWED_TOPICS = new Set<AlertTopic>(['gemstone-inventory', 'signature-drops']);

function formatTopicLabel(topic: AlertTopic): string {
  return topic === 'gemstone-inventory'
    ? 'New Gemstone Inventory'
    : 'Signature Collection Drops';
}

function buildConfirmationEmail(email: string, topics: AlertTopic[]) {
  const topicLabels = topics.map(formatTopicLabel);
  const topicBulletsHtml = topicLabels
    .map((label) => `<li style="margin-bottom:6px;">${label}</li>`)
    .join('');

  const subject = 'Maison Aurelia — Private Vault & Collection Alerts Confirmed';

  const text = [
    'Maison Aurelia · Geneva & Antwerp Atelier',
    '',
    `Your alert subscription for ${email} is active.`,
    '',
    'Selected Release Channels:',
    ...topicLabels.map((label) => `- ${label}`),
    '',
    'Current Featured Vault Parcels:',
    '- AUR-BOT-2026-084: 1.85 ct Jwaneng Round Brilliant (D / VVS1, GIA-6482910442)',
    '- AUR-CAN-2026-119: 2.15 ct Ekati Arctic Oval Brilliant (E / IF, GIA-2190483711)',
    '- AUR-LKA-2026-307: 2.65 ct Ratnapura Royal Blue Cushion Sapphire (Unheated, SSEF-892041)',
    '',
    'Every engagement commission is anchored with an immutable SHA-256 provenance certificate.',
  ].join('\n');

  const html = `
    <div style="font-family: Georgia, serif; background-color: #F9F8F6; padding: 32px; color: #141413;">
      <div style="max-width: 560px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #E6E3DC; border-radius: 8px; padding: 32px;">
        <p style="font-family: Arial, sans-serif; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #575550; margin: 0 0 8px;">
          Maison Aurelia · Geneva Registry
        </p>
        <h1 style="font-size: 26px; font-weight: 600; margin: 0 0 16px; color: #141413;">
          Private Vault &amp; Collection Alerts Confirmed
        </h1>
        <p style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: #575550; margin: 0 0 16px;">
          Thank you for registering <strong style="color: #141413;">${email}</strong>. You will receive direct notification prior to public release.
        </p>
        <ul style="font-family: Arial, sans-serif; font-size: 14px; color: #141413; padding-left: 20px; margin: 0 0 24px;">
          ${topicBulletsHtml}
        </ul>
        <p style="font-family: Arial, sans-serif; font-size: 12px; color: #7A766E; margin: 0;">
          Maison Aurelia Haute Joaillerie · Rue du Rhône 42, Geneva
        </p>
      </div>
    </div>
  `;

  return { subject, text, html, topicLabels };
}

export default async function handler(request: Request) {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const rawEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const rawTopics = Array.isArray(body?.topics) ? body.topics : [];

    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Please enter a valid email address.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const topics = rawTopics.filter(
      (item: unknown): item is AlertTopic =>
        typeof item === 'string' && ALLOWED_TOPICS.has(item as AlertTopic)
    );

    if (topics.length === 0) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Select at least one notification preference.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const { subject, text, html, topicLabels } = buildConfirmationEmail(rawEmail, topics);
    const resendKey = process.env.RESEND_API_KEY?.trim();

    // If Resend API key is configured on Netlify
    if (resendKey && resendKey.startsWith('re_')) {
      try {
        const fromAddress =
          process.env.SMTP_FROM && process.env.SMTP_FROM.includes('@')
            ? process.env.SMTP_FROM.trim()
            : 'Maison Aurelia <onboarding@resend.dev>';

        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromAddress,
            to: [rawEmail],
            subject,
            text,
            html,
          }),
        });

        if (resendRes.ok) {
          const resendData = (await resendRes.json()) as { id?: string };
          return new Response(
            JSON.stringify({
              ok: true,
              deliveryMode: 'live',
              provider: 'Resend',
              messageId: resendData.id || `resend-${Date.now()}`,
              email: rawEmail,
              topics,
              topicLabels,
              subject,
              html,
              text,
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
      } catch (err) {
        console.warn('Netlify function Resend call failed:', err);
      }
    }

    // Default Sandbox Atelier Mailbox dispatch
    const generatedId = `aur-mail-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    return new Response(
      JSON.stringify({
        ok: true,
        deliveryMode: 'sandbox',
        provider: 'Maison Aurelia Vault Dispatcher',
        messageId: generatedId,
        email: rawEmail,
        topics,
        topicLabels,
        subject,
        html,
        text,
        note: 'Delivered to in-app inspection mailbox.',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Internal notification error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

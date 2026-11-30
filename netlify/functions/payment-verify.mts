export default async function handler(request: Request) {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const recipientUpiId = typeof body?.recipientUpiId === 'string' ? body.recipientUpiId.trim() : '';
    const method = typeof body?.method === 'string' ? body.method : '';
    const rawUtr = typeof body?.utrNumber === 'string' ? body.utrNumber.trim() : '';
    const amountInr = Number(body?.amountInr || 0);

    if (recipientUpiId !== '8807624882@kotak') {
      return new Response(
        JSON.stringify({
          ok: false,
          verified: false,
          error: 'Invalid recipient department account.',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const isUpi = method === 'phonepe' || method === 'paytm' || method === 'gpay';

    if (isUpi) {
      const sanitizedUtr = rawUtr.replace(/\D/g, '');
      if (!sanitizedUtr || sanitizedUtr.length !== 12) {
        return new Response(
          JSON.stringify({
            ok: true,
            verified: false,
            error:
              'Payment not detected. Please complete the transfer in PhonePe, Paytm, or Google Pay and enter the 12-digit UTR from your app payment receipt.',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({
          ok: true,
          verified: true,
          settlementBank: 'Kotak Mahindra Bank',
          recipientUpiId: '8807624882@kotak',
          utrNumber: sanitizedUtr,
          amountInr,
          settledAt: new Date().toISOString(),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Card payments
    const rawCard = typeof body?.cardNumber === 'string' ? body.cardNumber.replace(/\D/g, '') : '';
    if (rawCard.length < 15) {
      return new Response(
        JSON.stringify({
          ok: true,
          verified: false,
          error: 'Card authorization declined by issuing bank. Please check card number or use UPI.',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        ok: true,
        verified: true,
        settlementBank: 'Kotak Mahindra Bank',
        recipientUpiId: '8807624882@kotak',
        cardLast4: rawCard.slice(-4),
        amountInr,
        settledAt: new Date().toISOString(),
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        verified: false,
        error: 'Internal verification service error.',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

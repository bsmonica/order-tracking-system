const apiKey = process.env.BREVO_API_KEY;

const payload = {
  sender: { name: 'OrderTrack System', email: 'bsmonica06@gmail.com' },
  to: [{ email: 'test@example.com', name: 'Test Customer' }],
  subject: `Test Order Update`,
  htmlContent: `<html><body>Test</body></html>`
};

async function test() {
  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const err = await response.json();
      console.error('Brevo API Error:', err);
    } else {
      console.log('Success:', await response.json());
    }
  } catch (err) {
    console.error('Network/Internal error:', err);
  }
}

test();

require('dotenv').config();
const apiKey = process.env.BREVO_API_KEY;

async function fetchSenders() {
  try {
    const response = await fetch('https://api.brevo.com/v3/senders', {
      method: 'GET',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      console.error('Error fetching senders:', await response.json());
    } else {
      const data = await response.json();
      console.log('Verified Senders:', JSON.stringify(data.senders, null, 2));
    }
  } catch (err) {
    console.error('Network Error:', err);
  }
}

fetchSenders();

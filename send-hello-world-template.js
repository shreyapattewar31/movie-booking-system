/**
 * Send WhatsApp Hello World Template
 * Tests the integration with a simple template message
 * Uses native https module (no dependencies needed)
 */

const https = require('https');

async function sendHelloWorldTemplate() {
  const phoneId = '1584152844772519';
  const token = 'EAAaLvIoUWZCYBTYUpgXGE171l0ZC38DunujLMa9OG0aQJOsiP88E8RnNwcnji5i0AKVz85Y3ZBrcM6ZCJCABZCO26oypzBuZC1UFZBMOfBqRrphiZCT08uJhf2N0HfNzzGnZB2zU3eEqgk2ls6UEKJoMfosAfZA0ENGYEYzZAjMIgk0uZARr0oD1PSYiPrgeKT6mzgZDZD';
  const recipientPhone = '919373074137';

  const payload = {
    messaging_product: 'whatsapp',
    to: recipientPhone,
    type: 'template',
    template: {
      name: 'hello_world',
      language: {
        code: 'en_US',
      },
    },
  };

  const payloadString = JSON.stringify(payload);

  console.log('\n' + '='.repeat(80));
  console.log('  Sending WhatsApp Hello World Template');
  console.log('='.repeat(80) + '\n');

  console.log('📋 Configuration:');
  console.log(`   Phone ID: ${phoneId}`);
  console.log(`   Recipient: ${recipientPhone}`);
  console.log(`   Template: hello_world`);
  console.log(`   Time: ${new Date().toLocaleString()}\n`);

  console.log('📤 Sending message...\n');

  return new Promise((resolve) => {
    const options = {
      hostname: 'graph.instagram.com',
      port: 443,
      path: `/v18.0/${phoneId}/messages`,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payloadString),
      },
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(data);

          if (res.statusCode === 200) {
            console.log('✅ MESSAGE SENT SUCCESSFULLY!\n');
            console.log('Response Details:');
            console.log(JSON.stringify(response, null, 2));
            console.log('');

            if (response.messages && response.messages[0]) {
              const messageId = response.messages[0].id;
              console.log(`📱 Message ID: ${messageId}`);
              console.log(`📞 Recipient: +${recipientPhone}`);
              console.log('');
              console.log('═'.repeat(80));
              console.log('✅ TEMPLATE MESSAGE SENT');
              console.log('═'.repeat(80));
              console.log('');
              console.log('📲 CHECK YOUR WHATSAPP!');
              console.log('   Look for a message on: 9373074137');
              console.log('   From your WhatsApp Business Account');
              console.log('   Message may take 1-2 minutes to arrive');
              console.log('');
              console.log('═'.repeat(80));
            }
          } else {
            console.log('❌ FAILED TO SEND\n');
            console.log(`Status Code: ${res.statusCode}`);
            console.log('Error Details:');
            console.log(JSON.stringify(response, null, 2));
            console.log('');
            console.log('═'.repeat(80));
            console.log('❌ MESSAGE FAILED');
            console.log('═'.repeat(80));
          }
        } catch (err) {
          console.log('❌ Parse Error\n');
          console.log('Raw Response:');
          console.log(data);
        }
        resolve();
      });
    });

    req.on('error', (error) => {
      console.log('❌ REQUEST ERROR\n');
      console.log('Error:', error.message);
      console.log('');
      console.log('═'.repeat(80));
      console.log('❌ MESSAGE FAILED');
      console.log('═'.repeat(80));
      resolve();
    });

    req.write(payloadString);
    req.end();
  });
}

// Execute
sendHelloWorldTemplate();

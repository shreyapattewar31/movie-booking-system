/**
 * WhatsApp Business API - Final Test with All Credentials
 * Tests with permanent token and test messaging account
 */

const https = require('https');

// Test all combinations
const TESTS = [
  {
    name: 'Test 1: Production Account with Permanent Token',
    phoneId: '1584152844772519',
    token: 'EAAaLvIoUWZCYBTYUpgXGE171l0ZC38DunujLMa9OG0aQJOsiP88E8RnNwcnji5i0AKVz85Y3ZBrcM6ZCJCABZCO26oypzBuZC1UFZBMOfBqRrphiZCT08uJhf2N0HfNzzGnZB2zU3eEqgk2ls6UEKJoMfosAfZA0ENGYEYzZAjMIgk0uZARr0oD1PSYiPrgeKT6mzgZDZD',
    recipientPhone: '919373074137',
  },
  {
    name: 'Test 2: Test Messaging Account with Permanent Token',
    phoneId: '1904506337260706',
    token: 'EAAaLvIoUWZCYBTYUpgXGE171l0ZC38DunujLMa9OG0aQJOsiP88E8RnNwcnji5i0AKVz85Y3ZBrcM6ZCJCABZCO26oypzBuZC1UFZBMOfBqRrphiZCT08uJhf2N0HfNzzGnZB2zU3eEqgk2ls6UEKJoMfosAfZA0ENGYEYzZAjMIgk0uZARr0oD1PSYiPrgeKT6mzgZDZD',
    recipientPhone: '919373074137',
  },
];

/**
 * Send WhatsApp Template Message
 */
function sendWhatsAppTemplate(phoneId, token, recipientPhone, templateName = 'hello_world') {
  const payload = {
    messaging_product: 'whatsapp',
    to: recipientPhone,
    type: 'template',
    template: {
      name: templateName,
      language: {
        code: 'en_US',
      },
    },
  };

  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'graph.instagram.com',
      port: 443,
      path: `/v18.0/${phoneId}/messages`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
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
          resolve({
            statusCode: res.statusCode,
            response,
          });
        } catch (err) {
          resolve({
            statusCode: res.statusCode,
            error: 'Parse error',
            raw: data,
          });
        }
      });
    });

    req.on('error', (error) => {
      reject({
        error: error.message,
      });
    });

    req.write(JSON.stringify(payload));
    req.end();
  });
}

/**
 * Main execution - Test all combinations
 */
async function main() {
  console.log('\n' + '='.repeat(80));
  console.log('  WhatsApp Business API - Comprehensive Test');
  console.log('='.repeat(80) + '\n');

  for (let i = 0; i < TESTS.length; i++) {
    const test = TESTS[i];
    console.log(`\n${'─'.repeat(80)}`);
    console.log(`${test.name}`);
    console.log(`${'─'.repeat(80)}\n`);

    console.log(`📋 Configuration:`);
    console.log(`   Phone ID: ${test.phoneId}`);
    console.log(`   Recipient: ${test.recipientPhone}`);
    console.log(`   Template: hello_world`);
    console.log(`   Token Length: ${test.token.length} characters\n`);

    console.log(`📤 Sending message...\n`);

    try {
      const result = await sendWhatsAppTemplate(
        test.phoneId,
        test.token,
        test.recipientPhone,
        'hello_world'
      );

      console.log(`Response Status: ${result.statusCode}\n`);

      if (result.statusCode === 200) {
        console.log('✅ SUCCESS!\n');
        console.log('Response:');
        console.log(JSON.stringify(result.response, null, 2));
        console.log('\n📱 Check your WhatsApp for the message on 9373074137');
        console.log('\n🎉 Integration Working - Ready for Production!\n');
        return;
      } else {
        console.log('❌ Failed\n');
        console.log('Response:');
        console.log(JSON.stringify(result.response, null, 2));
        console.log('');
      }
    } catch (err) {
      console.log('❌ Error\n');
      console.log(`Error: ${err.error}\n`);
    }
  }

  console.log(`\n${'─'.repeat(80)}`);
  console.log('All tests completed. Check results above.');
  console.log(`${'─'.repeat(80)}\n`);
}

main().catch(console.error);

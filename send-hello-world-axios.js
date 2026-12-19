/**
 * Send WhatsApp Hello World Template via Axios
 * Tests the integration with better header handling
 */

const axios = require('axios');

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

  console.log('\n' + '='.repeat(80));
  console.log('  Sending WhatsApp Hello World Template (via Axios)');
  console.log('='.repeat(80) + '\n');

  console.log('📋 Configuration:');
  console.log(`   Phone ID: ${phoneId}`);
  console.log(`   Recipient: ${recipientPhone}`);
  console.log(`   Template: hello_world`);
  console.log(`   Time: ${new Date().toLocaleString()}\n`);

  console.log('📤 Sending message...\n');

  try {
    const response = await axios.post(
      `https://graph.instagram.com/v18.0/${phoneId}/messages`,
      payload,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('✅ MESSAGE SENT SUCCESSFULLY!\n');
    console.log('Response Details:');
    console.log(JSON.stringify(response.data, null, 2));
    console.log('');

    if (response.data.messages && response.data.messages[0]) {
      const messageId = response.data.messages[0].id;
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
  } catch (error) {
    console.log('❌ FAILED TO SEND\n');
    
    if (error.response) {
      console.log(`Status Code: ${error.response.status}`);
      console.log('Error Details:');
      console.log(JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.log('No response received from server');
      console.log('Error:', error.message);
    } else {
      console.log('Error:', error.message);
    }
    
    console.log('');
    console.log('═'.repeat(80));
    console.log('❌ MESSAGE FAILED');
    console.log('═'.repeat(80));
  }
}

// Execute
sendHelloWorldTemplate();

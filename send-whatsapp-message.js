/**
 * WhatsApp Business API - Send Template Message
 * Tests the new token and sends a message
 */

const https = require('https');

// Configuration
const CONFIG = {
  phoneId: '1584152844772519',
  msgAccId: '1855508229007094',
  token: 'EAAaLvIoUWZCYBTfvBry97dWVqu28f8fXZBkSsgaCYWEWZCbjavMk9KDkNULHZAEZBKDzkEoiBZBhVBTuydladQD72j0lNQl5Bdmf6owWmEPwgPPS197FiXu52UOHfpAZBpHwhlIZCOvzAcRWBxlRxNcYhOPXLZAnwEEOzSYKU4CJPzO3H93YYdaOoJT2mfZCKLhx27jgBvZAdiR668WcvgOlAoaWgZA1ZBBFdyytXZBO1YhuvcqlaGvq1RdZAZCjfWK3v7xvsZBjt8LPwBVnhReZBOvQmYMZBO3',
  recipientPhone: '919373074137',
};

/**
 * Send WhatsApp Template Message
 */
async function sendWhatsAppTemplate(templateName = 'hello_world', params = []) {
  const payload = {
    messaging_product: 'whatsapp',
    to: CONFIG.recipientPhone,
    type: 'template',
    template: {
      name: templateName,
      language: {
        code: 'en_US',
      },
      ...(params.length > 0 && {
        components: [
          {
            type: 'body',
            parameters: params.map((param) => ({
              type: 'text',
              text: String(param),
            })),
          },
        ],
      }),
    },
  };

  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'graph.instagram.com',
      port: 443,
      path: `/v18.0/${CONFIG.phoneId}/messages`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CONFIG.token}`,
      },
    };

    console.log(`📤 Sending "${templateName}" template...`);
    console.log(`📱 To: ${CONFIG.recipientPhone}`);
    if (params.length > 0) {
      console.log(`📝 Parameters: ${params.join(', ')}`);
    }
    console.log('');

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (res.statusCode === 200) {
            resolve({
              success: true,
              status: res.statusCode,
              messageId: response.messages?.[0]?.id,
              response,
            });
          } else {
            reject({
              success: false,
              status: res.statusCode,
              error: response.error,
              response,
            });
          }
        } catch (err) {
          reject({
            success: false,
            error: 'Failed to parse response',
            status: res.statusCode,
            raw: data,
          });
        }
      });
    });

    req.on('error', (error) => {
      reject({
        success: false,
        error: error.message,
      });
    });

    req.write(JSON.stringify(payload));
    req.end();
  });
}

/**
 * Main execution
 */
async function main() {
  console.log('═'.repeat(70));
  console.log('  WhatsApp Business API - Message Sender');
  console.log('═'.repeat(70));
  console.log('');

  try {
    // Send hello_world template
    console.log('Step 1: Testing with "hello_world" template');
    console.log('-'.repeat(70));
    const result = await sendWhatsAppTemplate('hello_world');
    
    console.log('✅ SUCCESS!');
    console.log('');
    console.log('Response Details:');
    console.log(`  Status Code: ${result.status}`);
    console.log(`  Message ID: ${result.messageId}`);
    console.log('');
    console.log('Full Response:');
    console.log(JSON.stringify(result.response, null, 2));
    console.log('');

    console.log('═'.repeat(70));
    console.log('✅ MESSAGE SENT SUCCESSFULLY!');
    console.log('═'.repeat(70));
    console.log('');
    console.log('📱 Check your WhatsApp for the message on 9373074137');
    console.log('');

  } catch (err) {
    console.log('❌ FAILED!');
    console.log('');
    console.log('Error Details:');
    if (err.error?.message) {
      console.log(`  Error: ${err.error.message}`);
    } else if (err.error) {
      console.log(`  Error: ${err.error}`);
    } else {
      console.log(JSON.stringify(err, null, 2));
    }
    console.log('');
    
    if (err.status) {
      console.log(`  Status Code: ${err.status}`);
    }
    
    if (err.response) {
      console.log('  Full Response:');
      console.log(JSON.stringify(err.response, null, 2));
    }
    console.log('');
    
    console.log('═'.repeat(70));
    console.log('Troubleshooting:');
    console.log('  1. Verify token is valid: https://developers.facebook.com/apps');
    console.log('  2. Check phone number has country code (91)');
    console.log('  3. Verify template "hello_world" exists in your app');
    console.log('  4. Check WhatsApp Business account is active');
    console.log('═'.repeat(70));
    
    process.exit(1);
  }
}

main();

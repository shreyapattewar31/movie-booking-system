/**
 * WhatsApp Business API - Send Template Message
 * Sends a template message to a specified phone number
 */

const https = require('https');

// Configuration
const CONFIG = {
  phoneId: '1584152844772519',
  msgAccId: '1855508229007094',
  token: 'EAAaLvIoUWZCYBTTYNyjzjmLUFo9aZB6ccfk5MNxQFZABRYs3XkwFzKBZB2V0uhrqa7oONV1IP0XP32YJXCqpIlYigpJiRTOixaZC0QO8flsXxVwAT8DZAvQUfjWFum42ZCiTkzgTTUvYW3x9U5wLiV6B3CwDLJc0ICSWEzEqtV8SVlJWovlSwlAAGdMsLEJo2PMkplVuZBogWoblZBzazzSanlchcfonLZCgcsukClBnfDwHAjPeagUHW3WNLZCxVXqJ6jJtJv0ElAfgvftegxLu4z1',
  recipientPhone: '9373074137', // Add country code if needed: 919373074137
  templateName: 'hello_world', // Default template - change as needed
};

/**
 * Send WhatsApp Template Message
 * @param {Object} options - Configuration options
 * @param {string} options.templateName - Name of the template
 * @param {Array} options.templateParams - Parameters to fill in template
 */
async function sendWhatsAppTemplate(options = {}) {
  const {
    templateName = CONFIG.templateName,
    templateParams = [],
  } = options;

  // Ensure phone number has country code
  let phone = CONFIG.recipientPhone;
  if (!phone.startsWith('+')) {
    phone = phone.startsWith('91') ? phone : `91${phone}`;
  }

  const payload = {
    messaging_product: 'whatsapp',
    to: phone,
    type: 'template',
    template: {
      name: templateName,
      language: {
        code: 'en_US',
      },
      ...(templateParams.length > 0 && {
        components: [
          {
            type: 'body',
            parameters: templateParams.map((param) => ({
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
              messageId: response.messages?.[0]?.id,
              response,
            });
          } else {
            reject({
              success: false,
              status: res.statusCode,
              error: response.error,
            });
          }
        } catch (err) {
          reject({
            success: false,
            error: 'Failed to parse response',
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
 * Example usage with different templates
 */
async function examples() {
  console.log('WhatsApp Business API - Template Message Sender');
  console.log('='.repeat(50));
  console.log('');

  // Example 1: Send default hello_world template
  console.log('Example 1: Sending "hello_world" template...');
  try {
    const result1 = await sendWhatsAppTemplate({
      templateName: 'hello_world',
    });
    console.log('✅ Success!');
    console.log('Message ID:', result1.messageId);
    console.log('');
  } catch (err) {
    console.error('❌ Error:', err.error || err);
    console.log('');
  }

  // Example 2: Send template with parameters
  console.log('Example 2: Sending template with parameters...');
  try {
    const result2 = await sendWhatsAppTemplate({
      templateName: 'booking_confirmation', // Change to your template name
      templateParams: ['John', '12345', 'Delhi'],
    });
    console.log('✅ Success!');
    console.log('Message ID:', result2.messageId);
    console.log('');
  } catch (err) {
    console.error('❌ Error:', err.error || err);
    console.log('');
  }

  // Example 3: Send welcome template
  console.log('Example 3: Sending "welcome" template...');
  try {
    const result3 = await sendWhatsAppTemplate({
      templateName: 'welcome_message',
      templateParams: ['CineBook'],
    });
    console.log('✅ Success!');
    console.log('Message ID:', result3.messageId);
    console.log('');
  } catch (err) {
    console.error('❌ Error:', err.error || err);
    console.log('');
  }
}

// If running directly, execute examples
if (require.main === module) {
  examples().catch(console.error);
}

module.exports = { sendWhatsAppTemplate };

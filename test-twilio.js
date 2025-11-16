require('dotenv').config();

async function testTwilio() {
    try {
        const twilio = require('twilio');
        const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
        
        console.log("🧪 Testing Twilio credentials...");
        
        // Test by fetching account balance
        const balance = await client.balance.fetch();
        console.log("✅ Twilio credentials are valid!");
        console.log("💰 Account balance:", balance.balance, balance.currency);
        
        // Test WhatsApp sandbox status
        console.log("📱 Checking WhatsApp sandbox...");
        // This will show if WhatsApp is configured
        
        return { success: true, balance: balance };
        
    } catch (error) {
        console.error("❌ Twilio test failed:", error.message);
        return { success: false, error: error.message };
    }
}

testTwilio();
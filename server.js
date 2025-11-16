const express = require("express");
const dotenv = require("dotenv");
const axios = require("axios");
const fs = require("fs");
const path = require("path");

// Load our custom modules
const { parseResume } = require("./utils/parser.js");
const { saveResumeData, displayResumesHTML } = require("./utils/storage.js");
const { appendToGoogleSheets, initializeGoogleSheet } = require("./utils/google-sheets.js");

// Load environment variables
dotenv.config();

// Create Express app
const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.raw({ type: 'application/octet-stream', limit: '10mb' }));

// Create temp directory for file processing
const tempDir = path.join(__dirname, 'temp');
if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir);
    console.log("📁 Created temp directory");
}

// ==================== ROUTES ====================

// Homepage
app.get("/", (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>WhatsApp Resume Parser</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 40px; }
                .card { background: #f9f9f9; padding: 20px; margin: 15px 0; border-radius: 8px; }
                .button { display: inline-block; padding: 10px 20px; margin: 5px; 
                         background: #007bff; color: white; text-decoration: none; border-radius: 5px; }
                .success { background: #28a745; }
                .warning { background: #ffc107; color: black; }
            </style>
        </head>
        <body>
            <h1>WhatsApp Resume Parser 🚀</h1>
            <p>Automatically parse resumes sent via WhatsApp and store the data in Google Sheets.</p>
            
            <div class="card">
                <h2>Quick Actions</h2>
                <a href="/test" class="button">Test Parser</a>
                <a href="/resumes" class="button">View Saved Resumes</a>
                <a href="/test-sheets" class="button success">Test Google Sheets</a>
                <a href="/status" class="button">Server Status</a>
            </div>
            
            <div class="card">
                <h2>How It Works</h2>
                <ol>
                    <li>User sends resume PDF/DOCX or text via WhatsApp</li>
                    <li>System extracts key information (name, email, skills, etc.)</li>
                    <li>Data is saved to Google Sheets + Local backup</li>
                    <li>System replies with confirmation</li>
                </ol>
            </div>

            <div class="card">
                <h2>Storage</h2>
                <p>✅ <strong>Google Sheets:</strong> Main database</p>
                <p>✅ <strong>Local JSON:</strong> Backup storage</p>
            </div>

            <div class="card">
                <h2>Supported File Types</h2>
                <p>✅ <strong>PDF Files:</strong> Full text extraction</p>
                <p>✅ <strong>DOCX Files:</strong> Full text extraction</p>
                <p>✅ <strong>Text Messages:</strong> Direct parsing</p>
            </div>
        </body>
        </html>
    `);
});

// Server status
app.get("/status", (req, res) => {
    res.json({
        status: "running",
        timestamp: new Date().toISOString(),
        server: "WhatsApp Resume Parser",
        version: "1.0.0",
        features: {
            resume_parsing: true,
            local_storage: true,
            google_sheets: true,
            whatsapp_integration: true,
            pdf_support: true,
            docx_support: true
        },
        endpoints: {
            "GET /": "Homepage",
            "GET /status": "Server status", 
            "GET /test": "Test resume parser",
            "GET /resumes": "View saved resumes",
            "GET /test-sheets": "Test Google Sheets",
            "POST /parse-text": "Parse resume text",
            "POST /webhook": "WhatsApp webhook"
        }
    });
});

// Test resume parser form
app.get("/test", (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Test Resume Parser</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 40px; }
                textarea { width: 100%; height: 300px; padding: 10px; margin: 10px 0; }
                button { padding: 10px 20px; background: #28a745; color: white; border: none; cursor: pointer; }
                .result { margin-top: 20px; padding: 15px; background: #f8f9fa; border-radius: 5px; }
                .success { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
                .error { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
            </style>
        </head>
        <body>
            <h1>Test Resume Parser</h1>
            <a href="/">← Back to Home</a>
            
            <form id="parseForm">
                <h3>Paste Resume Text:</h3>
                <textarea name="text" placeholder="Enter resume text here...">
John Doe
Senior Software Developer


Education:
Bachelor of Science in Computer Science
Stanford University, 2018-2022 

Contact Information:
Email: john.doe@example.com
Phone: +1 (555) 123-4567
Location: San Francisco, CA
LinkedIn: linkedin.com/in/johndoe


Professional Experience:
Senior Developer at Tech Solutions Inc. (2022-Present)
- Full stack development with React and Node.js
- Team leadership and project management

Skills:
JavaScript, React, Node.js, Python, MongoDB, AWS, Docker
Current Company: Tech Solutions Inc.

Additional Information:

Total Experience: 3 years
Notice Period: 30 days
Role Applied: Senior Developer
                </textarea><br>
                <button type="submit">Parse Resume & Save to Google Sheets</button>
            </form>
            
            <div id="result" class="result"></div>
            
            <script>
                document.getElementById('parseForm').addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const formData = new FormData(e.target);
                    const text = formData.get('text');
                    
                    const resultDiv = document.getElementById('result');
                    resultDiv.innerHTML = '<p>⏳ Parsing resume and saving to Google Sheets...</p>';
                    
                    try {
                        const response = await fetch('/parse-text', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ text })
                        });
                        
                        const result = await response.json();
                        
                        if (result.success) {
                            resultDiv.className = 'result success';
                            resultDiv.innerHTML = \`
                                <h3>✅ Resume Parsed Successfully!</h3>
                                <h4>Extracted Information:</h4>
                                <pre>\${JSON.stringify(result.data, null, 2)}</pre>
                                <h4>Storage Results:</h4>
                                <p><strong>Local Storage:</strong> \${result.storage?.message || 'Not saved'}</p>
                                <p><strong>Google Sheets:</strong> \${result.sheets?.message || 'Not saved'}</p>
                                \${result.sheets?.success ? 
                                    '<p style="color: green;">✅ Data successfully saved to Google Sheets!</p>' : 
                                    '<p style="color: red;">❌ Google Sheets save failed: ' + (result.sheets?.error || 'Unknown error') + '</p>'
                                }
                                <p><a href="/test-sheets" target="_blank">Test Google Sheets</a> | <a href="/resumes">View Local Resumes</a></p>
                            \`;
                        } else {
                            resultDiv.className = 'result error';
                            resultDiv.innerHTML = \`
                                <h3>❌ Error</h3>
                                <p>\${result.error}</p>
                            \`;
                        }
                    } catch (error) {
                        resultDiv.className = 'result error';
                        resultDiv.innerHTML = \`
                            <h3>❌ Network Error</h3>
                            <p>\${error.message}</p>
                        \`;
                    }
                });
            </script>
        </body>
        </html>
    `);
});

// View saved resumes
app.get("/resumes", (req, res) => {
    const resumesHTML = displayResumesHTML();
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Saved Resumes</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 40px; }
                .resume-item { border: 1px solid #ddd; padding: 15px; margin: 10px 0; border-radius: 5px; }
                .button { display: inline-block; padding: 8px 15px; margin: 5px; 
                         background: #6c757d; color: white; text-decoration: none; border-radius: 3px; }
            </style>
        </head>
        <body>
            <h1>📊 Saved Resumes (Local Backup)</h1>
            <a href="/" class="button">← Back to Home</a>
            <a href="/test" class="button">Test Parser</a>
            <a href="/test-sheets" class="button">Test Google Sheets</a>
            <hr>
            ${resumesHTML}
        </body>
        </html>
    `);
});

// Test Google Sheets integration
app.get("/test-sheets", async (req, res) => {
    try {
        const testData = {
            FullName: "Google Sheets Test User",
            Email: "sheets-test@example.com",
            PhoneNumber: "+1-555-987-6543",
            Location: "Test City, TC",
            LinkedIn: "linkedin.com/in/testuser",
            Skills: ["Google Sheets", "API Integration", "Testing"],
            Education: "Test University - Bachelor of Testing",
            Experience: "2 years of testing experience",
            CurrentCompany: "Test Solutions Inc.",
            TotalExperience: "2 years",
            NoticePeriod: "15 days",
            RoleAppliedFor: "QA Tester",
            Source: "test",
            Timestamp: new Date().toISOString()
        };

        console.log("🧪 Testing Google Sheets integration...");
        const result = await appendToGoogleSheets(testData);
        
        let message = "";
        if (result.success) {
            message = `<div style="background: #d4edda; color: #155724; padding: 15px; border-radius: 5px;">
                <h3>✅ Google Sheets Test Successful!</h3>
                <p>Test data has been successfully saved to your Google Sheet.</p>
                <p><strong>Details:</strong> ${result.message}</p>
                <p><strong>Updated Range:</strong> ${result.details?.updates?.updatedRange || 'N/A'}</p>
                <p><strong>Updated Rows:</strong> ${result.details?.updates?.updatedRows || 'N/A'}</p>
            </div>`;
        } else {
            message = `<div style="background: #f8d7da; color: #721c24; padding: 15px; border-radius: 5px;">
                <h3>❌ Google Sheets Test Failed</h3>
                <p><strong>Error:</strong> ${result.error}</p>
                <p><strong>Message:</strong> ${result.message}</p>
                <p>Please check:</p>
                <ul>
                    <li>credentials.json file exists</li>
                    <li>GOOGLE_SHEET_ID is correct in .env file</li>
                    <li>Service account has editor access to the sheet</li>
                    <li>Sheet exists and is accessible</li>
                </ul>
            </div>`;
        }

        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Test Google Sheets</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; }
                    .button { display: inline-block; padding: 8px 15px; margin: 5px; 
                             background: #6c757d; color: white; text-decoration: none; border-radius: 3px; }
                    pre { background: #f8f9fa; padding: 15px; border-radius: 5px; }
                </style>
            </head>
            <body>
                <h1>🧪 Google Sheets Integration Test</h1>
                <a href="/" class="button">← Back to Home</a>
                <a href="/test" class="button">Test Parser</a>
                <hr>
                
                ${message}
                
                <h3>Test Data Sent:</h3>
                <pre>${JSON.stringify(testData, null, 2)}</pre>
                
                <h3>API Response:</h3>
                <pre>${JSON.stringify(result, null, 2)}</pre>
                
                <div style="margin-top: 20px; padding: 15px; background: #e9ecef; border-radius: 5px;">
                    <h4>Next Steps:</h4>
                    <ol>
                        <li>Check your Google Sheet - you should see the test data</li>
                        <li>If it failed, check the error message above</li>
                        <li>Test the main parser at <a href="/test">/test</a></li>
                    </ol>
                </div>
            </body>
            </html>
        `);

    } catch (error) {
        res.status(500).send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Google Sheets Test Error</title>
                <style>body { font-family: Arial, sans-serif; margin: 40px; }</style>
            </head>
            <body>
                <h1>❌ Google Sheets Test Error</h1>
                <p><strong>Error:</strong> ${error.message}</p>
                <p><a href="/">← Back to Home</a></p>
            </body>
            </html>
        `);
    }
});

// API endpoint to parse resume text
app.post("/parse-text", async (req, res) => {
    try {
        const { text } = req.body;
        
        if (!text || text.trim().length === 0) {
            return res.status(400).json({ 
                success: false, 
                error: "Text is required" 
            });
        }

        console.log("📝 Received text for parsing...");
        
        // Parse the resume
        const extractedData = await parseResume(text);
        console.log("✅ Parsing completed:", extractedData.FullName);
        
        // Save to local storage
        console.log("💾 Saving to local storage...");
        const storageResult = await saveResumeData(extractedData);
        console.log("💾 Local storage result:", storageResult);
        
        // Save to Google Sheets
        console.log("📊 Saving to Google Sheets...");
        const sheetsResult = await appendToGoogleSheets(extractedData);
        console.log("📊 Google Sheets result:", sheetsResult);

        res.json({
            success: true,
            data: extractedData,
            storage: storageResult,
            sheets: sheetsResult,
            message: "Resume parsed and saved successfully"
        });

    } catch (error) {
        console.error("❌ Error in /parse-text:", error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// WhatsApp webhook endpoint
app.post("/webhook", async (req, res) => {
    console.log("📱 WhatsApp webhook received");
    
    const from = req.body.From;        // User's WhatsApp number
    const body = req.body.Body;        // Message text
    const mediaUrl = req.body.MediaUrl0; // File URL if media sent
    const mediaContentType = req.body.MediaContentType0; // File type

    // Immediately respond to Twilio (important!)
    res.type('text/xml');
    res.send('<Response></Response>');

    // Process the message in background
    processWhatsAppMessage(from, body, mediaUrl, mediaContentType);
});

// Function to process WhatsApp messages
async function processWhatsAppMessage(from, body, mediaUrl, mediaContentType) {
    try {
        console.log(`📱 Processing message from: ${from}`);
        
        let extractedData = {};
        let message = "";

        // Handle PDF files
        if (mediaUrl && mediaContentType === 'application/pdf') {
            console.log("📄 Processing PDF resume...");
            
            try {
                // Download the PDF file
                const response = await axios.get(mediaUrl, { 
                    responseType: "arraybuffer",
                    headers: {
                        'Authorization': `Basic ${Buffer.from(
                            `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`
                        ).toString('base64')}`
                    }
                });
                
                const fileBuffer = Buffer.from(response.data);
                
                // Parse the resume
                extractedData = await parseResume(fileBuffer, mediaContentType);
                message = "✅ Thank you! Your PDF resume has been processed and saved to our database.";
                
            } catch (fileError) {
                console.error("❌ Error processing PDF:", fileError);
                message = "❌ Sorry, there was an error processing your PDF file. Please try again.";
            }
            
        } 
        // Handle DOCX files
        else if (mediaUrl && (mediaContentType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || mediaContentType === 'application/msword')) {
            console.log("📄 Processing DOCX resume...");
            
            try {
                // Download the DOCX file
                const response = await axios.get(mediaUrl, { 
                    responseType: "arraybuffer",
                    headers: {
                        'Authorization': `Basic ${Buffer.from(
                            `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`
                        ).toString('base64')}`
                    }
                });
                
                const fileBuffer = Buffer.from(response.data);
                
                // Parse the resume
                extractedData = await parseResume(fileBuffer, mediaContentType);
                message = "✅ Thank you! Your DOCX resume has been processed and saved to our database.";
                
            } catch (fileError) {
                console.error("❌ Error processing DOCX:", fileError);
                message = "❌ Sorry, there was an error processing your DOCX file. Please try again.";
            }
        }
        // Handle text messages
        else if (body && body.trim()) {
            console.log("📝 Processing text resume...");
            extractedData = await parseResume(body);
            message = "✅ Thank you! Your information has been processed and saved to our database.";
        } 
        // No valid content
        else {
            message = "❌ Please send a PDF/DOCX resume or text containing your information.";
        }

        // Save to storage if we have data
        if (extractedData && Object.keys(extractedData).length > 0) {
            // Save to local storage
            await saveResumeData(extractedData);
            console.log("💾 Resume data saved to local storage");
            
            // Save to Google Sheets
            const sheetsResult = await appendToGoogleSheets(extractedData);
            if (sheetsResult.success) {
                console.log("✅ Data saved to Google Sheets");
            } else {
                console.log("⚠️ Could not save to Google Sheets:", sheetsResult.error);
            }
        }

        // Send reply to user
        if (message && from) {
            await sendWhatsAppReply(from, message);
        }

    } catch (error) {
        console.error("❌ Error processing WhatsApp message:", error);
        
        // Send error reply
        if (from) {
            await sendWhatsAppReply(from, "❌ Sorry, there was an error processing your request. Please try again.");
        }
    }
}

// Function to send WhatsApp replies
async function sendWhatsAppReply(to, message) {
    try {
        const twilio = require('twilio');
        const client = twilio(
            process.env.TWILIO_ACCOUNT_SID, 
            process.env.TWILIO_AUTH_TOKEN
        );
        
        await client.messages.create({
            body: message,
            from: 'whatsapp:+14155238886', // Twilio sandbox number
            to: to
        });
        
        console.log("✅ WhatsApp reply sent to user");
        
    } catch (error) {
        console.error("❌ Error sending WhatsApp reply:", error);
    }
}

// Initialize Google Sheets on server start
async function initializeSheets() {
    try {
        console.log("🔄 Initializing Google Sheets...");
        const result = await initializeGoogleSheet();
        if (result.success) {
            console.log("✅ Google Sheets initialized successfully");
        } else {
            console.log("⚠️ Google Sheets initialization skipped:", result.error);
        }
    } catch (error) {
        console.log("⚠️ Google Sheets initialization error:", error.message);
    }
}

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
    console.log(`
╔══════════════════════════════════════╗
║       WhatsApp Resume Parser         ║
║         with Google Sheets           ║
║            Server Started!           ║
╚══════════════════════════════════════╝
🚀 Server running on port ${PORT}
📍 Homepage: http://localhost:${PORT}
🔧 Status: http://localhost:${PORT}/status
🧪 Test: http://localhost:${PORT}/test
📊 Resumes: http://localhost:${PORT}/resumes
📈 Sheets Test: http://localhost:${PORT}/test-sheets
📱 Webhook: http://localhost:${PORT}/webhook

Storage:
✅ Local JSON Backup
✅ Google Sheets Integration

Supported File Types:
✅ PDF Files
✅ DOCX Files  
✅ Text Messages

Next steps:
1. Install mammoth: npm install mammoth
2. Test Google Sheets: http://localhost:${PORT}/test-sheets
3. Test full parser: http://localhost:${PORT}/test
4. Setup Twilio webhook with ngrok
    `);
    
    // Initialize Google Sheets
    await initializeSheets();
});
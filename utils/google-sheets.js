const { google } = require("googleapis");
const fs = require("fs");

// Google Sheets integration
async function appendToGoogleSheets(data) {
    try {
        console.log("📊 Starting Google Sheets integration...");
        
        // Check if credentials file exists
        if (!fs.existsSync('credentials.json')) {
            console.log("❌ Google credentials not found");
            return { 
                success: false, 
                message: "Google credentials not found. Please add credentials.json file" 
            };
        }

        // Check if sheet ID is configured
        if (!process.env.GOOGLE_SHEET_ID) {
            console.log("❌ Google Sheet ID not configured");
            return { 
                success: false, 
                message: "GOOGLE_SHEET_ID not found in .env file" 
            };
        }

        console.log("🔑 Authenticating with Google Sheets...");
        const auth = new google.auth.GoogleAuth({
            keyFile: "credentials.json",
            scopes: ["https://www.googleapis.com/auth/spreadsheets"],
        });

        const sheets = google.sheets({ version: "v4", auth });
        
        // Prepare the data row - REMOVED DUPLICATE TIMESTAMP
        const row = [
            data.FullName || "",
            data.Email || "",
            data.PhoneNumber || "",
            data.Location || "",
            data.LinkedIn || "",
            Array.isArray(data.Skills) ? data.Skills.join(", ") : data.Skills || "",
            data.Education || "",
            data.Experience || "",
            data.CurrentCompany || "",
            data.TotalExperience || "",
            data.NoticePeriod || "",
            data.RoleAppliedFor || "", // This should now be populated
            new Date().toISOString() // SINGLE timestamp at the end
        ];

        console.log("📝 Preparing to append row to Google Sheets:");
        console.log("   Name:", data.FullName);
        console.log("   Email:", data.Email);
        console.log("   Role Applied:", data.RoleAppliedFor || "Not specified");
        console.log("   Sheet ID:", process.env.GOOGLE_SHEET_ID);

        const response = await sheets.spreadsheets.values.append({
            spreadsheetId: process.env.GOOGLE_SHEET_ID,
            range: "Sheet1!A:M", // A-M for 13 columns
            valueInputOption: "RAW",
            insertDataOption: "INSERT_ROWS",
            requestBody: {
                values: [row]
            }
        });

        console.log("✅ Successfully saved to Google Sheets!");
        console.log("   Updated range:", response.data.updates.updatedRange);
        console.log("   Updated rows:", response.data.updates.updatedRows);
        
        return { 
            success: true, 
            message: "Data saved to Google Sheets",
            details: response.data
        };

    } catch (error) {
        console.error("❌ Google Sheets error:", error.message);
        
        // More detailed error information
        if (error.code === 404) {
            return { 
                success: false, 
                error: "Sheet not found. Check GOOGLE_SHEET_ID and ensure service account has access" 
            };
        } else if (error.code === 403) {
            return { 
                success: false, 
                error: "Permission denied. Check if service account has edit access to the sheet" 
            };
        }
        
        return { 
            success: false, 
            error: error.message 
        };
    }
}

// Initialize Google Sheet with headers (FIXED - removed duplicate header)
async function initializeGoogleSheet() {
    try {
        if (!fs.existsSync('credentials.json')) {
            return { success: false, error: "credentials.json not found" };
        }

        if (!process.env.GOOGLE_SHEET_ID) {
            return { success: false, error: "GOOGLE_SHEET_ID not configured" };
        }

        const auth = new google.auth.GoogleAuth({
            keyFile: "credentials.json",
            scopes: ["https://www.googleapis.com/auth/spreadsheets"],
        });

        const sheets = google.sheets({ version: "v4", auth });

        // Headers - 13 columns total (A-M)
        const headers = [
            [
                "FullName", 
                "Email", 
                "PhoneNumber", 
                "Location", 
                "LinkedIn", 
                "Skills", 
                "Education", 
                "Experience", 
                "CurrentCompany", 
                "TotalExperience", 
                "NoticePeriod", 
                "RoleAppliedFor", 
                "Timestamp"  // SINGLE timestamp header
            ]
        ];

        await sheets.spreadsheets.values.update({
            spreadsheetId: process.env.GOOGLE_SHEET_ID,
            range: "Sheet1!A1:M1", // A1 to M1 for 13 columns
            valueInputOption: "RAW",
            requestBody: {
                values: headers
            }
        });

        console.log("✅ Google Sheets initialized with headers (13 columns A-M)");
        return { success: true };

    } catch (error) {
        console.error("❌ Error initializing Google Sheets:", error);
        return { success: false, error: error.message };
    }
}

module.exports = { appendToGoogleSheets, initializeGoogleSheet };
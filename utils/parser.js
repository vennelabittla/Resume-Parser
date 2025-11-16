// const pdfParse = require("pdf-parse");

// // Main function to parse resumes
// async function parseResume(input, contentType = null) {
//     try {
//         console.log("🔄 Starting resume parsing...");
        
//         let text = "";

//         // Handle PDF files
//         if (Buffer.isBuffer(input) && contentType === 'application/pdf') {
//             console.log("📄 Processing PDF file...");
//             const data = await pdfParse(input);
//             text = data.text;
//             console.log(`✅ PDF parsed. Extracted ${text.length} characters`);
//         } 
//         // Handle text input
//         else if (typeof input === 'string') {
//             console.log("📝 Processing text input...");
//             text = input;
//         } 
//         // Handle other cases
//         else {
//             text = input.toString();
//         }

//         // Use regex to extract information
//         const extractedData = extractWithRegex(text);
//         console.log("✅ Resume parsing completed");
        
//         return extractedData;

//     } catch (error) {
//         console.error("❌ Error parsing resume:", error.message);
//         // Return basic structure even if parsing fails
//         return createFallbackData(input);
//     }
// }

// // Extract information using regex patterns
// function extractWithRegex(text) {
//     console.log("🔍 Extracting information with regex...");
    
//     // Email regex
//     const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
//     const emailMatch = text.match(emailRegex);
    
//     // Phone regex (international format)
//     const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
//     const phoneMatch = text.match(phoneRegex);
    
//     // LinkedIn profile regex
//     const linkedInRegex = /(https?:\/\/)?(www\.)?linkedin\.com\/(in|company)\/[A-Za-z0-9-]+\/?/;
//     const linkedInMatch = text.match(linkedInRegex);
    
//     // Extract name (simple: first non-empty line)
//     const lines = text.split('\n').filter(line => line.trim().length > 2);
//     const potentialName = lines.length > 0 ? lines[0].trim() : "Candidate";
    
//     // Extract skills (common keywords)
//     const skills = extractSkills(text);
    
//     // Extract education
//     const education = extractEducation(text);
    
//     // Extract experience
//     const experience = extractExperience(text);

//     // Extract Role Applied For (IMPROVED)
//     const roleAppliedFor = extractRoleAppliedFor(text);

//     return {
//         FullName: potentialName.length > 50 ? "Candidate" : potentialName,
//         Email: emailMatch ? emailMatch[0] : "Not found",
//         PhoneNumber: phoneMatch ? phoneMatch[0] : "Not found",
//         Location: extractLocation(text),
//         LinkedIn: linkedInMatch ? linkedInMatch[0] : "Not found",
//         Skills: skills,
//         Education: education,
//         Experience: experience,
//         CurrentCompany: extractCurrentCompany(text),
//         TotalExperience: extractTotalExperience(text),
//         NoticePeriod: extractNoticePeriod(text),
//         RoleAppliedFor: roleAppliedFor, // Now properly extracted
//         Source: "whatsapp",
//         Timestamp: new Date().toISOString()
//     };
// }

// // IMPROVED: Extract Role Applied For
// function extractRoleAppliedFor(text) {
//     console.log("🎯 Extracting Role Applied For...");
    
//     const rolePatterns = [
//         /role\s*(?:applied|desired|target|seeking)[:\s]*([^\n\.]+)/i,
//         /position\s*(?:applied|desired|target|seeking)[:\s]*([^\n\.]+)/i,
//         /applying\s*(?:for|as)[:\s]*([^\n\.]+)/i,
//         /interested\s*(?:in|for)[:\s]*([^\n\.]+)/i,
//         /looking\s*(?:for|to)[:\s]*([^\n\.]+)/i,
//         /role[:\s]*([^\n\.]+)/i,
//         /position[:\s]*([^\n\.]+)/i,
//         /desired\s*role[:\s]*([^\n\.]+)/i,
//         /target\s*role[:\s]*([^\n\.]+)/i
//     ];
    
//     for (let pattern of rolePatterns) {
//         const match = text.match(pattern);
//         if (match && match[1]) {
//             const role = match[1].trim();
//             if (role && role.length > 2 && role.length < 100) {
//                 console.log("✅ Found Role Applied For:", role);
//                 return role;
//             }
//         }
//     }
    
//     // Fallback: Look for common job titles in the text
//     const jobTitles = [
//         'developer', 'engineer', 'manager', 'analyst', 'designer', 'architect',
//         'consultant', 'specialist', 'lead', 'senior', 'junior', 'full stack',
//         'front end', 'back end', 'software', 'web', 'mobile', 'data',
//         'qa', 'test', 'devops', 'system', 'network', 'security'
//     ];
    
//     const lines = text.split('\n');
//     for (let line of lines) {
//         const lowerLine = line.toLowerCase();
//         if (jobTitles.some(title => lowerLine.includes(title)) && 
//             line.length < 100 && 
//             !line.includes('@') && // Not an email
//             !line.includes('http')) { // Not a URL
//             console.log("✅ Found potential role in text:", line.trim());
//             return line.trim();
//         }
//     }
    
//     console.log("❌ No role applied for found");
//     return "Not specified";
// }

// // Helper function to extract skills
// function extractSkills(text) {
//     const skillKeywords = [
//         'javascript', 'react', 'node.js', 'python', 'java', 'html', 'css', 
//         'sql', 'mongodb', 'aws', 'docker', 'git', 'typescript', 'angular', 
//         'vue', 'php', 'c++', 'c#', 'ruby', 'swift', 'kotlin', 'mysql',
//         'postgresql', 'redis', 'linux', 'nginx', 'jenkins', 'kubernetes'
//     ];
    
//     const foundSkills = skillKeywords.filter(skill => 
//         text.toLowerCase().includes(skill)
//     );
    
//     return foundSkills.length > 0 ? foundSkills : ["Technical skills in resume"];
// }

// // Helper function to extract education
// function extractEducation(text) {
//     const educationKeywords = [
//         'bachelor', 'master', 'phd', 'degree', 'university', 'college', 
//         'b.tech', 'm.tech', 'be', 'me', 'bsc', 'msc', 'ba', 'ma'
//     ];
    
//     const lines = text.split('\n');
//     const educationLines = lines.filter(line => 
//         educationKeywords.some(keyword => line.toLowerCase().includes(keyword))
//     );
    
//     return educationLines.length > 0 ? educationLines.join('; ') : "Education details in resume";
// }

// // Helper function to extract experience
// function extractExperience(text) {
//     const experienceRegex = /(\d+)\s*(?:year|yr)s?/i;
//     const experienceMatch = text.match(experienceRegex);
    
//     if (experienceMatch) {
//         return `${experienceMatch[1]} years of experience`;
//     }
    
//     return "Work experience details in resume";
// }

// // Helper function to extract location
// function extractLocation(text) {
//     const locationIndicators = ['location', 'address', 'city', 'based in', 'from'];
//     const lines = text.split('\n');
    
//     for (let line of lines) {
//         const lowerLine = line.toLowerCase();
//         if (locationIndicators.some(indicator => lowerLine.includes(indicator))) {
//             const location = line.replace(/.*?:\s*/i, '').trim();
//             return location || "Location mentioned in resume";
//         }
//     }
//     return "Location not specified";
// }

// // Helper function to extract current company
// function extractCurrentCompany(text) {
//     const companyIndicators = ['company', 'at', 'works at', 'employed at', 'current company'];
//     const lines = text.split('\n');
    
//     for (let line of lines) {
//         const lowerLine = line.toLowerCase();
//         if (companyIndicators.some(indicator => lowerLine.includes(indicator)) && 
//             line.length < 100) {
//             return line.replace(/.*?:\s*/i, '').trim() || "Company mentioned in resume";
//         }
//     }
//     return "Current company not specified";
// }

// // Helper function to extract total experience
// function extractTotalExperience(text) {
//     const experienceRegex = /(\d+)\s*(?:year|yr)s?/i;
//     const experienceMatch = text.match(experienceRegex);
//     return experienceMatch ? `${experienceMatch[1]} years` : "Experience mentioned in resume";
// }

// // Helper function to extract notice period
// function extractNoticePeriod(text) {
//     const noticeRegex = /notice\s*period:?\s*(\d+\s*(?:days?|months?)|immediate)/i;
//     const match = text.match(noticeRegex);
//     return match ? match[1] : "Notice period not specified";
// }

// // Fallback data in case of errors
// function createFallbackData(input) {
//     return {
//         FullName: "Candidate",
//         Email: "Extraction failed",
//         PhoneNumber: "Extraction failed",
//         Location: "",
//         LinkedIn: "",
//         Skills: ["Check resume"],
//         Education: "Details in resume",
//         Experience: "Details in resume",
//         CurrentCompany: "",
//         TotalExperience: "",
//         NoticePeriod: "",
//         RoleAppliedFor: "",
//         Source: "whatsapp",
//         Timestamp: new Date().toISOString(),
//         RawText: input.toString().substring(0, 500)
//     };
// }

// module.exports = { parseResume };





const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

// Main function to parse resumes
async function parseResume(input, contentType = null) {
    try {
        console.log("🔄 Starting resume parsing...");
        
        let text = "";

        // Handle PDF files
        if (Buffer.isBuffer(input) && contentType === 'application/pdf') {
            console.log("📄 Processing PDF file...");
            const data = await pdfParse(input);
            text = data.text;
            console.log(`✅ PDF parsed. Extracted ${text.length} characters`);
        } 
        // Handle DOCX files
        else if (Buffer.isBuffer(input) && (contentType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || contentType === 'application/msword')) {
            console.log("📄 Processing DOCX file...");
            const result = await mammoth.extractRawText({ buffer: input });
            text = result.value;
            console.log(`✅ DOCX parsed. Extracted ${text.length} characters`);
        }
        // Handle text input
        else if (typeof input === 'string') {
            console.log("📝 Processing text input...");
            text = input;
        } 
        // Handle other cases
        else {
            text = input.toString();
        }

        // Use regex to extract information
        const extractedData = extractWithRegex(text);
        console.log("✅ Resume parsing completed");
        
        return extractedData;

    } catch (error) {
        console.error("❌ Error parsing resume:", error.message);
        // Return basic structure even if parsing fails
        return createFallbackData(input);
    }
}

// Extract information using regex patterns
function extractWithRegex(text) {
    console.log("🔍 Extracting information with regex...");
    
    // Email regex
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
    const emailMatch = text.match(emailRegex);
    
    // Phone regex (international format)
    const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
    const phoneMatch = text.match(phoneRegex);
    
    // LinkedIn profile regex
    const linkedInRegex = /(https?:\/\/)?(www\.)?linkedin\.com\/(in|company)\/[A-Za-z0-9-]+\/?/;
    const linkedInMatch = text.match(linkedInRegex);
    
    // Extract name (simple: first non-empty line)
    const lines = text.split('\n').filter(line => line.trim().length > 2);
    const potentialName = lines.length > 0 ? lines[0].trim() : "Candidate";
    
    // Extract skills (common keywords)
    const skills = extractSkills(text);
    
    // Extract education
    const education = extractEducation(text);
    
    // Extract experience
    const experience = extractExperience(text);

    // Extract Role Applied For (IMPROVED)
    const roleAppliedFor = extractRoleAppliedFor(text);

    return {
        FullName: potentialName.length > 50 ? "Candidate" : potentialName,
        Email: emailMatch ? emailMatch[0] : "Not found",
        PhoneNumber: phoneMatch ? phoneMatch[0] : "Not found",
        Location: extractLocation(text),
        LinkedIn: linkedInMatch ? linkedInMatch[0] : "Not found",
        Skills: skills,
        Education: education,
        Experience: experience,
        CurrentCompany: extractCurrentCompany(text),
        TotalExperience: extractTotalExperience(text),
        NoticePeriod: extractNoticePeriod(text),
        RoleAppliedFor: roleAppliedFor, // Now properly extracted
        Source: "whatsapp",
        Timestamp: new Date().toISOString()
    };
}

// IMPROVED: Extract Role Applied For
function extractRoleAppliedFor(text) {
    console.log("🎯 Extracting Role Applied For...");
    
    const rolePatterns = [
        /role\s*(?:applied|desired|target|seeking)[:\s]*([^\n\.]+)/i,
        /position\s*(?:applied|desired|target|seeking)[:\s]*([^\n\.]+)/i,
        /applying\s*(?:for|as)[:\s]*([^\n\.]+)/i,
        /interested\s*(?:in|for)[:\s]*([^\n\.]+)/i,
        /looking\s*(?:for|to)[:\s]*([^\n\.]+)/i,
        /role[:\s]*([^\n\.]+)/i,
        /position[:\s]*([^\n\.]+)/i,
        /desired\s*role[:\s]*([^\n\.]+)/i,
        /target\s*role[:\s]*([^\n\.]+)/i
    ];
    
    for (let pattern of rolePatterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
            const role = match[1].trim();
            if (role && role.length > 2 && role.length < 100) {
                console.log("✅ Found Role Applied For:", role);
                return role;
            }
        }
    }
    
    // Fallback: Look for common job titles in the text
    const jobTitles = [
        'developer', 'engineer', 'manager', 'analyst', 'designer', 'architect',
        'consultant', 'specialist', 'lead', 'senior', 'junior', 'full stack',
        'front end', 'back end', 'software', 'web', 'mobile', 'data',
        'qa', 'test', 'devops', 'system', 'network', 'security'
    ];
    
    const lines = text.split('\n');
    for (let line of lines) {
        const lowerLine = line.toLowerCase();
        if (jobTitles.some(title => lowerLine.includes(title)) && 
            line.length < 100 && 
            !line.includes('@') && // Not an email
            !line.includes('http')) { // Not a URL
            console.log("✅ Found potential role in text:", line.trim());
            return line.trim();
        }
    }
    
    console.log("❌ No role applied for found");
    return "Not specified";
}

// Helper function to extract skills
function extractSkills(text) {
    const skillKeywords = [
        'javascript', 'react', 'node.js', 'python', 'java', 'html', 'css', 
        'sql', 'mongodb', 'aws', 'docker', 'git', 'typescript', 'angular', 
        'vue', 'php', 'c++', 'c#', 'ruby', 'swift', 'kotlin', 'mysql',
        'postgresql', 'redis', 'linux', 'nginx', 'jenkins', 'kubernetes'
    ];
    
    const foundSkills = skillKeywords.filter(skill => 
        text.toLowerCase().includes(skill)
    );
    
    return foundSkills.length > 0 ? foundSkills : ["Technical skills in resume"];
}

// Helper function to extract education
function extractEducation(text) {
    const educationKeywords = [
        'bachelor', 'master', 'phd', 'degree', 'university', 'college', 
        'b.tech', 'm.tech', 'be', 'me', 'bsc', 'msc', 'ba', 'ma'
    ];
    
    const lines = text.split('\n');
    const educationLines = lines.filter(line => 
        educationKeywords.some(keyword => line.toLowerCase().includes(keyword))
    );
    
    return educationLines.length > 0 ? educationLines.join('; ') : "Education details in resume";
}

// Helper function to extract experience
function extractExperience(text) {
    const experienceRegex = /(\d+)\s*(?:year|yr)s?/i;
    const experienceMatch = text.match(experienceRegex);
    
    if (experienceMatch) {
        return `${experienceMatch[1]} years of experience`;
    }
    
    return "Work experience details in resume";
}

// Helper function to extract location
function extractLocation(text) {
    const locationIndicators = ['location', 'address', 'city', 'based in', 'from'];
    const lines = text.split('\n');
    
    for (let line of lines) {
        const lowerLine = line.toLowerCase();
        if (locationIndicators.some(indicator => lowerLine.includes(indicator))) {
            const location = line.replace(/.*?:\s*/i, '').trim();
            return location || "Location mentioned in resume";
        }
    }
    return "Location not specified";
}

// Helper function to extract current company
function extractCurrentCompany(text) {
    const companyIndicators = ['company', 'at', 'works at', 'employed at', 'current company'];
    const lines = text.split('\n');
    
    for (let line of lines) {
        const lowerLine = line.toLowerCase();
        if (companyIndicators.some(indicator => lowerLine.includes(indicator)) && 
            line.length < 100) {
            return line.replace(/.*?:\s*/i, '').trim() || "Company mentioned in resume";
        }
    }
    return "Current company not specified";
}

// Helper function to extract total experience
function extractTotalExperience(text) {
    const experienceRegex = /(\d+)\s*(?:year|yr)s?/i;
    const experienceMatch = text.match(experienceRegex);
    return experienceMatch ? `${experienceMatch[1]} years` : "Experience mentioned in resume";
}

// Helper function to extract notice period
function extractNoticePeriod(text) {
    const noticeRegex = /notice\s*period:?\s*(\d+\s*(?:days?|months?)|immediate)/i;
    const match = text.match(noticeRegex);
    return match ? match[1] : "Notice period not specified";
}

// Fallback data in case of errors
function createFallbackData(input) {
    return {
        FullName: "Candidate",
        Email: "Extraction failed",
        PhoneNumber: "Extraction failed",
        Location: "",
        LinkedIn: "",
        Skills: ["Check resume"],
        Education: "Details in resume",
        Experience: "Details in resume",
        CurrentCompany: "",
        TotalExperience: "",
        NoticePeriod: "",
        RoleAppliedFor: "",
        Source: "whatsapp",
        Timestamp: new Date().toISOString(),
        RawText: input.toString().substring(0, 500)
    };
}

module.exports = { parseResume };
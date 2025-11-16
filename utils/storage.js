const fs = require("fs");
const path = require("path");

// Save parsed resume data to local JSON file
async function saveResumeData(data) {
    try {
        console.log("💾 Saving resume data...");
        
        const backupFile = 'resumes-backup.json';
        let allResumes = [];
        
        // Read existing data if file exists
        if (fs.existsSync(backupFile)) {
            try {
                const fileContent = fs.readFileSync(backupFile, 'utf8');
                if (fileContent.trim()) {
                    allResumes = JSON.parse(fileContent);
                    console.log(`📁 Loaded ${allResumes.length} existing resumes`);
                }
            } catch (readError) {
                console.log("⚠️ Could not read existing file, starting fresh");
                allResumes = [];
            }
        } else {
            console.log("📁 No existing backup file, creating new one");
        }
        
        // Add new resume data with unique ID
        const newResume = {
            ...data,
            id: `resume_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            savedAt: new Date().toISOString()
        };
        
        allResumes.push(newResume);
        
        // Save back to file with proper formatting
        fs.writeFileSync(backupFile, JSON.stringify(allResumes, null, 2));
        
        console.log(`✅ Resume saved successfully! Total resumes: ${allResumes.length}`);
        console.log(`📊 Saved resume for: ${data.FullName} (${data.Email})`);
        
        return { 
            success: true, 
            message: `Resume saved. Total in database: ${allResumes.length}`,
            id: newResume.id,
            count: allResumes.length
        };
        
    } catch (error) {
        console.error("❌ Error saving resume data:", error.message);
        return { 
            success: false, 
            error: error.message 
        };
    }
}

// Get all saved resumes
function getAllResumes() {
    try {
        const backupFile = 'resumes-backup.json';
        
        if (!fs.existsSync(backupFile)) {
            console.log("📁 No resumes backup file found");
            return { success: true, data: [], count: 0 };
        }
        
        const fileContent = fs.readFileSync(backupFile, 'utf8');
        
        if (!fileContent.trim()) {
            return { success: true, data: [], count: 0 };
        }
        
        const resumes = JSON.parse(fileContent);
        console.log(`📊 Found ${resumes.length} resumes in backup file`);
        
        return { 
            success: true, 
            data: resumes,
            count: resumes.length 
        };
        
    } catch (error) {
        console.error("❌ Error reading resumes:", error.message);
        return { 
            success: false, 
            error: error.message 
        };
    }
}

// View saved resumes via web
function displayResumesHTML() {
    const result = getAllResumes();
    
    if (!result.success) {
        return `
            <div style="background: #f8d7da; color: #721c24; padding: 15px; border-radius: 5px;">
                <h3>❌ Error loading resumes</h3>
                <p>${result.error}</p>
            </div>
        `;
    }
    
    if (result.count === 0) {
        return `
            <div style="background: #e2e3e5; color: #383d41; padding: 20px; border-radius: 5px; text-align: center;">
                <h3>📭 No Resumes Saved Yet</h3>
                <p>No resumes have been parsed and saved yet.</p>
                <p><a href="/test">Go test the parser</a> to see it in action!</p>
            </div>
        `;
    }
    
    let html = `<h2>📊 Saved Resumes (${result.count})</h2>`;
    
    result.data.forEach((resume, index) => {
        html += `
        <div style="border: 1px solid #ddd; padding: 20px; margin: 15px 0; border-radius: 8px; background: white; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <h3 style="margin: 0; color: #2c3e50;">${index + 1}. ${resume.FullName}</h3>
                <span style="background: #3498db; color: white; padding: 4px 8px; border-radius: 12px; font-size: 12px;">
                    ${new Date(resume.savedAt).toLocaleDateString()}
                </span>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 15px;">
                <div>
                    <p><strong>📧 Email:</strong> ${resume.Email}</p>
                    <p><strong>📞 Phone:</strong> ${resume.PhoneNumber}</p>
                    <p><strong>📍 Location:</strong> ${resume.Location || 'Not specified'}</p>
                    <p><strong>💼 Current Company:</strong> ${resume.CurrentCompany || 'Not specified'}</p>
                </div>
                <div>
                    <p><strong>🎓 Education:</strong> ${resume.Education}</p>
                    <p><strong>💼 Experience:</strong> ${resume.Experience}</p>
                    <p><strong>⏰ Notice Period:</strong> ${resume.NoticePeriod || 'Not specified'}</p>
                </div>
            </div>
            
            <div style="margin-top: 15px;">
                <p><strong>🛠️ Skills:</strong></p>
                <div style="display: flex; flex-wrap: wrap; gap: 5px;">
                    ${Array.isArray(resume.Skills) ? 
                      resume.Skills.map(skill => 
                        `<span style="background: #e74c3c; color: white; padding: 4px 8px; border-radius: 12px; font-size: 12px;">${skill}</span>`
                      ).join('') : 
                      `<span>${resume.Skills}</span>`
                    }
                </div>
            </div>
            
            ${resume.LinkedIn && resume.LinkedIn !== 'Not found' ? `
                <p style="margin-top: 10px;">
                    <strong>🔗 LinkedIn:</strong> 
                    <a href="${resume.LinkedIn.startsWith('http') ? resume.LinkedIn : 'https://' + resume.LinkedIn}" target="_blank">
                        ${resume.LinkedIn}
                    </a>
                </p>
            ` : ''}
            
            <div style="margin-top: 15px; padding-top: 10px; border-top: 1px solid #eee; font-size: 12px; color: #7f8c8d;">
                <strong>ID:</strong> ${resume.id} | 
                <strong>Saved:</strong> ${new Date(resume.savedAt).toLocaleString()} |
                <strong>Source:</strong> ${resume.Source || 'web'}
            </div>
        </div>
        `;
    });
    
    return html;
}

// Export functions
module.exports = { 
    saveResumeData, 
    getAllResumes, 
    displayResumesHTML 
};
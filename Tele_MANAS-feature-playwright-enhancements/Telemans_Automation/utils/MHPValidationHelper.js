class MHPValidationHelper {
    /**
     * Validates ICD 11 codes against expected values
     */
    static validateICD11Code(actualCode, expectedCode) {
        if (expectedCode === null) {
            return actualCode === '' || actualCode === null;
        }
        return actualCode === expectedCode;
    }

    /**
     * Generates random future date for callback scheduling
     */
    static generateRandomCallbackDate() {
        const futureDate = new Date();
        const randomDays = Math.floor(Math.random() * 7) + 1; // 1-7 days in future
        futureDate.setDate(futureDate.getDate() + randomDays);
        return futureDate.toISOString().split('T')[0];
    }

    /**
     * Generates random time for callback scheduling
     */
    static generateRandomCallbackTime() {
        const hours = Math.floor(Math.random() * 8) + 9; // 9 AM to 5 PM
        const minutes = Math.floor(Math.random() * 4) * 15; // 0, 15, 30, 45 minutes
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    }

    /**
     * Validates caller profile data
     */
    static validateCallerProfile(actualProfile, expectedProfile) {
        const validations = {
            nameMatch: actualProfile.name === expectedProfile.name,
            telemanasIdExists: actualProfile.telemanasId && actualProfile.telemanasId.length > 0,
            ageGenderMatch: actualProfile.ageGender === `${expectedProfile.age}, ${expectedProfile.gender}`,
            locationMatch: actualProfile.location === `${expectedProfile.city}, ${expectedProfile.state}`
        };

        return {
            isValid: Object.values(validations).every(v => v),
            validations
        };
    }

    /**
     * Formats complaint data for logging
     */
    static formatComplaintsForLog(complaints) {
        return complaints.map((complaint, index) => 
            `${index + 1}. ${complaint.complaint} (${complaint.onset}, ${complaint.duration} ${complaint.select})`
        ).join('\n');
    }

    /**
     * Validates that required sections are filled
     */
    static validateRequiredSections(sections) {
        const required = ['chiefComplaints', 'history', 'mseFindings'];
        const missing = required.filter(section => !sections[section] || sections[section].length === 0);
        
        return {
            isValid: missing.length === 0,
            missingSections: missing
        };
    }

    /**
     * Extracts Tele MANAS ID from text
     */
    static extractTelemanasId(text) {
        const match = text.match(/(\d{12})/);
        return match ? match[1] : null;
    }
}

module.exports = MHPValidationHelper;
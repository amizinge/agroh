class WASAMSASDatabase {
    constructor() {
        const hasWindow = typeof window !== 'undefined';
        const origin = hasWindow && window.WASAMSAS_API_BASE_URL
            ? window.WASAMSAS_API_BASE_URL
            : hasWindow && window.location
                ? window.location.origin
                : 'http://localhost:3000';

        this.apiBaseUrl = `${origin.replace(/\/$/, '')}/api`;
    }

    async createUser(userData) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/auth/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to create user');
            }

            return await response.json();
        } catch (error) {
            console.error('Error creating user:', error);
            return null;
        }
    }

    async findUserByEmail(email) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/user/${email}`);
            if (!response.ok) return null;
            return await response.json();
        } catch (error) {
            console.error('Error finding user:', error);
            return null;
        }
    }

    async login(email, password) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            if (!response.ok) {
                return null;
            }

            return await response.json();
        } catch (error) {
            console.error('Error logging in:', error);
            return null;
        }
    }

    async getUserApplications(userId) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/applications/${userId}`);
            if (!response.ok) return [];
            return await response.json();
        } catch (error) {
            console.error('Error fetching applications:', error);
            return [];
        }
    }

    async createApplication(applicationData) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/applications`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(applicationData)
            });

            if (!response.ok) {
                throw new Error('Failed to create application');
            }

            return await response.json();
        } catch (error) {
            console.error('Error creating application:', error);
            return null;
        }
    }

    // Helper for grants (kept local for now as it's static data)
    getGrantById(grantId) {
        const grants = [
            { id: 'g1', name: 'Small Scale Farming Grant', amount: 5000 },
            { id: 'g2', name: 'Equipment Modernization Fund', amount: 15000 },
            { id: 'g3', name: 'Sustainable Agriculture Initiative', amount: 10000 }
        ];
        return grants.find(g => g.id === grantId);
    }
}

// Initialize database instance
const database = new WASAMSASDatabase();

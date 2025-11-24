const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error('Please set MONGODB_URI in your environment before running this script.');
}

async function run() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        const userData = {
            firstName: "Mongo",
            lastName: "User",
            email: "mongo.user.test@example.com",
            phone: "233123456789",
            dob: "1990-01-01",
            gender: "male",
            password: "Password123!",
            country: "ghana",
            region: "Accra",
            address: "Farm Rd",
            farmSize: "5", // String "5" for Number field
            farmingType: "crop-cultivation",
            experience: "2-5",
            income: "5000-10000",
            education: "bachelor",
            training: "on", // Checkbox "on" for Boolean field
            supportType: "Funding",
            goals: "Expand",
            source: "social-media",
            idType: "national-id",
            idNumber: "GHA-123456789",
            emergencyName: "Jane Doe",
            emergencyPhone: "233987654321"
        };

        console.log('Attempting to save user:', userData);

        const user = new User(userData);
        await user.save();

        console.log('User saved successfully');
    } catch (error) {
        console.error('Error saving user:', error);
    } finally {
        await mongoose.disconnect();
    }
}

run();

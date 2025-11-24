const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const User = require('./models/User');
const Application = require('./models/Application');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mailer = require('./services/mailer');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const config = require('./config');

config.require(['MONGODB_URI', 'JWT_SECRET', 'SESSION_SECRET']);

const app = express();
// Newsletter Endpoint
app.post('/api/newsletter', async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        // In a real app, we would save the subscriber to a DB
        // For now, just send a confirmation/welcome to the newsletter
        await mailer.sendNewsletter(email, '<p>Thank you for subscribing to our newsletter! You will receive updates on grants and agricultural opportunities.</p>');

        res.status(200).json({ message: 'Subscribed successfully' });
    } catch (error) {
        console.error('Newsletter subscription error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

const PORT = config.port;

// Middleware
const corsOptions = config.corsOrigin ? { origin: config.corsOrigin, credentials: true } : {};
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Authentication Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Authentication token required' });

    jwt.verify(token, config.jwtSecret, (err, user) => {
        if (err) return res.status(403).json({ message: 'Invalid or expired token' });
        req.user = user;
        next();
    });
};

// Block access to server-side files when serving static assets
const blockedPaths = ['/server.js', '/config.js', '/package.json', '/package-lock.json', '/reproduce_issue.js', '/.env'];
app.use((req, res, next) => {
    if (blockedPaths.some(path => req.path.includes(path))) {
        return res.status(404).end();
    }
    next();
});

app.use(express.static('.')); // Serve static files from current directory
app.use(session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: config.env === 'production',
        maxAge: 1000 * 60 * 60 * 24
    }
}));
app.use(passport.initialize());
app.use(passport.session());

// MongoDB Connection
mongoose.set('strictQuery', true);

mongoose.connect(config.mongodbUri)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

// Google Auth Routes
const googleAuthEnabled = Boolean(config.google.clientID && config.google.clientSecret);

if (googleAuthEnabled) {
    app.get('/auth/google',
        passport.authenticate('google', { scope: ['profile', 'email'] }));

    app.get('/auth/google/callback',
        passport.authenticate('google', { failureRedirect: '/login.html' }),
        function (req, res) {
            const token = jwt.sign({ userId: req.user._id }, config.jwtSecret, { expiresIn: '24h' });

            res.send(`
            <script>
                localStorage.setItem('wasamsas_token', '${token}');
                localStorage.setItem('wasamsas_user', '${JSON.stringify(req.user)}');
                window.location.href = '/dashboard.html';
            </script>
        `);
        });
} else {
    console.warn('Google OAuth is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to enable it.');
    app.get('/auth/google', (_req, res) => res.status(501).json({ message: 'Google login is not configured' }));
    app.get('/auth/google/callback', (_req, res) => res.status(501).json({ message: 'Google login is not configured' }));
}

// Auth Routes
const fs = require('fs');

// Passport Config
if (googleAuthEnabled) {
    passport.use(new GoogleStrategy({
        clientID: config.google.clientID,
        clientSecret: config.google.clientSecret,
        callbackURL: config.google.callbackURL
    },
        async function (accessToken, refreshToken, profile, cb) {
            try {
                let user = await User.findOne({ googleId: profile.id });
                if (!user) {
                    // Check if user exists with same email
                    user = await User.findOne({ email: profile.emails[0].value });
                    if (user) {
                        user.googleId = profile.id;
                        await user.save();
                    } else {
                        // Create new user
                        const generatePaymentId = () => {
                            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
                            let result = 'WAS-';
                            for (let i = 0; i < 6; i++) {
                                result += chars.charAt(Math.floor(Math.random() * chars.length));
                            }
                            return result;
                        };

                        let paymentId = generatePaymentId();
                        while (await User.findOne({ paymentId })) {
                            paymentId = generatePaymentId();
                        }

                        user = new User({
                            googleId: profile.id,
                            firstName: profile.name.givenName,
                            lastName: profile.name.familyName,
                            email: profile.emails[0].value,
                            paymentId: paymentId,
                            // Default values for required fields
                            paymentId: paymentId,
                            // Default values for required fields
                            password: Math.random().toString(36), // Random password (will be hashed by pre-save hook)
                            phone: 'Not Provided',
                            dob: new Date(),
                            gender: 'other',
                            country: 'Not Provided',
                            region: 'Not Provided',
                            address: 'Not Provided',
                            farmSize: 0,
                            farmingType: 'other',
                            experience: '0-2',
                            income: '0-5000',
                            education: 'other',
                            training: false,
                            supportType: 'Funding',
                            goals: 'Not Provided',
                            source: 'google',
                            idType: 'other',
                            idNumber: 'Not Provided',
                            emergencyName: 'Not Provided',
                            emergencyPhone: 'Not Provided'
                        });
                        await user.save();

                        // Send Welcome Email
                        mailer.sendWelcomeEmail(user).catch(err => console.error('Failed to send welcome email:', err));
                    }
                }
                return cb(null, user);
            } catch (err) {
                return cb(err);
            }
        }
    ));
}

passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});

app.post('/api/auth/signup', async (req, res) => {
    try {
        const { email } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Generate Payment ID
        const generatePaymentId = () => {
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
            let result = 'WAS-';
            for (let i = 0; i < 6; i++) {
                result += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            return result;
        };

        const userData = req.body;
        userData.paymentId = generatePaymentId();

        // Ensure uniqueness (simple check, could be improved with loop)
        while (await User.findOne({ paymentId: userData.paymentId })) {
            userData.paymentId = generatePaymentId();
        }

        const user = new User(userData);
        await user.save();

        // Send Welcome Email
        mailer.sendWelcomeEmail(user).catch(err => console.error('Failed to send welcome email:', err));

        const token = jwt.sign({ userId: user._id }, config.jwtSecret, { expiresIn: '24h' });
        res.status(201).json({ token, user });
    } catch (error) {
        fs.appendFileSync('server_error.log', `${new Date().toISOString()} - Signup Error: ${error.message}\n${error.stack}\n`);
        res.status(500).json({ message: 'Error creating user', error: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user._id }, config.jwtSecret, { expiresIn: '24h' });
        res.json({ token, user });
    } catch (error) {
        res.status(500).json({ message: 'Error logging in', error: error.message });
    }
});

// User Routes
app.get('/api/user/:email', authenticateToken, async (req, res) => {
    try {
        const user = await User.findOne({ email: req.params.email });
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user', error: error.message });
    }
});

// Application Routes
app.get('/api/applications/:userId', authenticateToken, async (req, res) => {
    try {
        const applications = await Application.find({ userId: req.params.userId });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching applications', error: error.message });
    }
});

app.post('/api/applications', authenticateToken, async (req, res) => {
    try {
        const application = new Application(req.body);
        await application.save();
        res.status(201).json(application);
    } catch (error) {
        res.status(500).json({ message: 'Error creating application', error: error.message });
    }
});

// Payment Routes
app.post('/api/payment/confirm', authenticateToken, async (req, res) => {
    try {
        const { amount, method } = req.body;
        const userId = req.user.userId; // Extracted from token

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Send confirmation email
        await mailer.sendPaymentConfirmation(user, amount, method);

        res.status(200).json({ message: 'Payment confirmation sent' });
    } catch (error) {
        console.error('Payment confirmation error:', error);
        res.status(500).json({ message: 'Error processing payment confirmation' });
    }
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

// Start Server
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

module.exports = app;

const nodemailer = require('nodemailer');
const config = require('../config');

// Create a transporter using either provided SMTP credentials or a throwaway Ethereal account for non-production use.
let transporter;

async function createTransporter() {
    if (transporter) return transporter;

    try {
        if (config.smtp.host && config.smtp.user && config.smtp.pass) {
            transporter = nodemailer.createTransport({
                host: config.smtp.host,
                port: config.smtp.port || 587,
                secure: false,
                auth: {
                    user: config.smtp.user,
                    pass: config.smtp.pass,
                },
            });
            console.log('Mailer initialized with configured SMTP host');
            return transporter;
        }

        if (config.env === 'production') {
            throw new Error('SMTP credentials are required in production.');
        }

        const testAccount = await nodemailer.createTestAccount();

        transporter = nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: testAccount.user, // generated ethereal user
                pass: testAccount.pass, // generated ethereal password
            },
        });

        console.log('Mailer initialized with Ethereal account:', testAccount.user);
        return transporter;
    } catch (error) {
        console.error('Failed to create mail transporter:', error);
        return null;
    }
}

// Initialize transporter
createTransporter();

const sendEmail = async (to, subject, html) => {
    const transport = await createTransporter();
    if (!transport) return;

    try {
        const info = await transport.sendMail({
            from: config.smtp.from, // sender address
            to: to, // list of receivers
            subject: subject, // Subject line
            html: html, // html body
        });

        console.log("Message sent: %s", info.messageId);
        console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
        return info;
    } catch (error) {
        console.error("Error sending email:", error);
    }
};

const sendWelcomeEmail = async (user) => {
    const subject = "Welcome to WASAMSAS!";
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2D5016;">Welcome to WASAMSAS, ${user.firstName}!</h2>
            <p>Thank you for joining the West African Support for Small & Mid-Scale Agro Startups.</p>
            <p>Your account has been successfully created. Here are your details:</p>
            <ul>
                <li><strong>Name:</strong> ${user.firstName} ${user.lastName}</li>
                <li><strong>Email:</strong> ${user.email}</li>
                <li><strong>Payment ID:</strong> ${user.paymentId}</li>
            </ul>
            <p>Please use your <strong>Payment ID</strong> as the narration/reference for all payments.</p>
            <p>Best regards,<br>The WASAMSAS Team</p>
        </div>
    `;
    return sendEmail(user.email, subject, html);
};

const sendPaymentConfirmation = async (user, amount, method) => {
    const subject = "Payment Confirmation";
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2D5016;">Payment Received</h2>
            <p>Dear ${user.firstName},</p>
            <p>We have received your payment of <strong>$${amount}</strong> via ${method}.</p>
            <p>Your application is now being processed.</p>
            <p>Best regards,<br>The WASAMSAS Team</p>
        </div>
    `;
    return sendEmail(user.email, subject, html);
};

const sendNewsletter = async (email, content) => {
    const subject = "WASAMSAS Newsletter";
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2D5016;">WASAMSAS Updates</h2>
            <div>${content}</div>
            <p style="font-size: 12px; color: #666; margin-top: 20px;">You are receiving this email because you subscribed to our newsletter.</p>
        </div>
    `;
    return sendEmail(email, subject, html);
};

module.exports = {
    sendWelcomeEmail,
    sendPaymentConfirmation,
    sendNewsletter
};

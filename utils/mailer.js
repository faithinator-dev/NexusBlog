const nodemailer = require('nodemailer');
require('dotenv').config();

// SMTP configuration from environment variables
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

/**
 * Send an email
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} html - Email content in HTML
 */
const sendEmail = async (to, subject, html) => {
    try {
        const info = await transporter.sendMail({
            from: `"Nexus Blog Admin" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html
        });
        console.log('Message sent: %s', info.messageId);
        if (process.env.EMAIL_HOST.includes('ethereal')) {
            console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
        }
    } catch (error) {
        console.error('Error sending email:', error);
    }
};

module.exports = sendEmail;

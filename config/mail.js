require('dotenv').config();
const nodemailer = require("nodemailer");
const { 
    MAIL_USERNAME, 
    MAIL_PASSWORD, 
    MAIL_HOST, 
    MAIL_PORT 
} = process.env;

const transporter = nodemailer.createTransport({
    host: MAIL_HOST,
    port: MAIL_PORT,
    auth: {
        user: MAIL_USERNAME,
        pass: MAIL_PASSWORD
    }
});

module.exports = transporter.sendMail.bind(transporter);
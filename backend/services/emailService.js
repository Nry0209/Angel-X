const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
    },
});

const sendEmail = async ({ to, subject, text, html }) => {
    await transporter.sendMail({
        from: `"TRACE Angel X" <${process.env.SMTP_USER}>`,
        to,
        subject,
        text,
        html,
    });
};

module.exports = {
    sendEmail,
};

require('dotenv').config({
  path: require('path').join(__dirname, '../.env')
});

const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: 587, // ✅ correct
      secure: false, // ✅ for 587
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"Smart Grievance Tracking System" <${process.env.EMAIL_FROM}>`,
      to: options.email,
      subject: options.subject,
      text: options.message,
      html: options.html,
    };

    await transporter.sendMail(mailOptions);

    console.log("✅ Email Sent");

  } catch (error) {
    console.error("❌ Email Error:", error.message);
  }
};

module.exports = sendEmail;


if (require.main === module) {
  sendEmail({
    email: 'kishorraguram.g2023cse@sece.ac.in',
    subject: 'Test Email',
    message: 'Working bro 🚀'
  });
}
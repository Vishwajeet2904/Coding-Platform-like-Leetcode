const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendResetEmail = async (toEmail, resetToken, firstName) => {
    const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;

    const mailOptions = {
        from: `"CodeArena" <${process.env.EMAIL_USER}>`,
        to: toEmail,
        subject: 'Reset your CodeArena password',
        html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; background: #1a1a1a; color: #eff1f6; padding: 40px; border-radius: 12px;">
            <h1 style="color: #ffa116; font-size: 24px; margin-bottom: 8px;">&lt;CodeArena&gt;</h1>
            <h2 style="font-size: 18px; margin-bottom: 16px;">Reset your password</h2>
            <p style="color: #8d8d8d; font-size: 14px; line-height: 1.6;">Hi ${firstName},</p>
            <p style="color: #8d8d8d; font-size: 14px; line-height: 1.6;">We received a request to reset your password. Click the button below to set a new password. This link expires in <strong style="color: #eff1f6;">15 minutes</strong>.</p>
            <div style="text-align: center; margin: 32px 0;">
                <a href="${resetUrl}" style="background: #ffa116; color: #1a1a1a; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 15px;">Reset Password</a>
            </div>
            <p style="color: #555; font-size: 12px; line-height: 1.6;">If you didn't request a password reset, you can safely ignore this email. Your password will not be changed.</p>
            <hr style="border: none; border-top: 1px solid #3a3a3a; margin: 24px 0;">
            <p style="color: #555; font-size: 12px;">Or copy this link: <a href="${resetUrl}" style="color: #ffa116;">${resetUrl}</a></p>
        </div>
        `
    };

    await transporter.sendMail(mailOptions);
};

const sendOTPEmail = async (toEmail, otp, firstName) => {
    const mailOptions = {
        from: `"CodeArena" <${process.env.EMAIL_USER}>`,
        to: toEmail,
        subject: 'Verify your CodeArena account',
        html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; background: #1a1a1a; color: #eff1f6; padding: 40px; border-radius: 12px;">
            <h1 style="color: #ffa116; font-size: 24px; margin-bottom: 8px;">&lt;CodeArena&gt;</h1>
            <h2 style="font-size: 18px; margin-bottom: 16px;">Verify your email</h2>
            <p style="color: #8d8d8d; font-size: 14px; line-height: 1.6;">Hi ${firstName},</p>
            <p style="color: #8d8d8d; font-size: 14px; line-height: 1.6;">Use the OTP below to verify your email address. It expires in <strong style="color: #eff1f6;">10 minutes</strong>.</p>
            <div style="text-align: center; margin: 32px 0;">
                <div style="background: #282828; border: 2px solid #ffa116; border-radius: 12px; padding: 24px; display: inline-block;">
                    <span style="font-size: 40px; font-weight: 800; letter-spacing: 12px; color: #ffa116; font-family: monospace;">${otp}</span>
                </div>
            </div>
            <p style="color: #555; font-size: 12px; line-height: 1.6;">If you didn't create a CodeArena account, you can safely ignore this email.</p>
        </div>
        `
    };
    await transporter.sendMail(mailOptions);
};

module.exports = { sendResetEmail, sendOTPEmail };

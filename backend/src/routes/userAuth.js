const express = require('express');
const authRouter = express.Router();
const {register, login, logout, adminRegister, deleteProfile, verifyOTP, resendOTP} = require('../controllers/userAuthent');
const userMiddleware = require("../middleware/userMiddleware");
const adminMiddleware = require('../middleware/adminMiddleware');
const User = require('../models/user');
const Submission = require('../models/submission');
const { rateLimit } = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { sendResetEmail } = require('../utils/emailService');

const authLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 10,
    handler: (req, res) => res.status(429).json({ message: 'Too many attempts. Please wait a minute.' })
});

authRouter.post('/register', authLimiter, register);
authRouter.post('/login', authLimiter, login);
authRouter.post('/verify-otp', verifyOTP);
authRouter.post('/resend-otp', resendOTP);
authRouter.post('/logout', userMiddleware, logout);
authRouter.post('/admin/register', adminMiddleware, adminRegister);
authRouter.delete('/deleteProfile', userMiddleware, deleteProfile);

authRouter.get('/check', userMiddleware, (req, res) => {
    const reply = {
        firstName: req.result.firstName,
        emailId: req.result.emailId,
        _id: req.result._id,
        role: req.result.role,
        points: req.result.points || 0,
        streak: req.result.streak || 0,
    };
    res.status(200).json({ user: reply, message: "Valid User" });
});

// Profile page
authRouter.get('/profile/:id', userMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('firstName lastName emailId points streak problemSolved createdAt role')
            .populate({ path: 'problemSolved', select: '_id title difficulty tags' });

        if (!user) return res.status(404).json({ message: 'User not found' });

        // Recent submissions - filter out ones where problem was deleted
        const recentSubmissions = (await Submission.find({ userId: req.params.id })
            .sort({ createdAt: -1 })
            .limit(20)
            .populate({ path: 'problemId', select: 'title difficulty' }))
            .filter(s => s.problemId !== null)
            .slice(0, 10);

        // All submissions in last year for heatmap
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
        const allSubmissions = await Submission.find({
            userId: req.params.id,
            createdAt: { $gte: oneYearAgo }
        }).select('createdAt status');

        // Build heatmap data: { 'YYYY-MM-DD': count }
        const heatmap = {};
        allSubmissions.forEach(sub => {
            const d = new Date(sub.createdAt);
            const date = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
            heatmap[date] = (heatmap[date] || 0) + 1;
        });

        const easySolved = user.problemSolved.filter(p => p.difficulty === 'easy').length;
        const mediumSolved = user.problemSolved.filter(p => p.difficulty === 'medium').length;
        const hardSolved = user.problemSolved.filter(p => p.difficulty === 'hard').length;

        res.status(200).json({
            user: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                emailId: user.emailId,
                points: user.points || 0,
                streak: user.streak || 0,
                role: user.role,
                createdAt: user.createdAt,
                totalSolved: user.problemSolved.length,
                easySolved,
                mediumSolved,
                hardSolved,
                problemSolved: user.problemSolved,
            },
            recentSubmissions,
            heatmap
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Leaderboard
authRouter.get('/leaderboard', userMiddleware, async (req, res) => {
    try {
        const users = await User.find({ role: 'user' })
            .select('firstName lastName points problemSolved createdAt')
            .sort({ points: -1 })
            .limit(50);

        const leaderboard = users.map((u, i) => ({
            rank: i + 1,
            _id: u._id,
            firstName: u.firstName,
            lastName: u.lastName,
            points: u.points || 0,
            totalSolved: u.problemSolved.length,
        }));

        res.status(200).json(leaderboard);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Forgot Password
authRouter.post('/forgot-password', async (req, res) => {
    try {
        const { emailId } = req.body;
        if (!emailId) return res.status(400).json({ message: 'Email is required' });

        const user = await User.findOne({ emailId });
        // Always return success to prevent email enumeration
        if (!user) return res.status(200).json({ message: 'If this email exists, a reset link has been sent.' });

        // Generate reset token (expires in 15 min)
        const resetToken = jwt.sign(
            { _id: user._id, purpose: 'reset' },
            process.env.JWT_KEY,
            { expiresIn: 15 * 60 }
        );

        await sendResetEmail(user.emailId, resetToken, user.firstName);
        res.status(200).json({ message: 'If this email exists, a reset link has been sent.' });
    } catch (err) {
        console.error('Forgot password error:', err.message);
        res.status(500).json({ message: 'Failed to send reset email' });
    }
});

// Reset Password
authRouter.post('/reset-password/:token', async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        if (!password || password.length < 8)
            return res.status(400).json({ message: 'Password must be at least 8 characters' });

        const payload = jwt.verify(token, process.env.JWT_KEY);
        if (payload.purpose !== 'reset')
            return res.status(400).json({ message: 'Invalid reset token' });

        const hashedPassword = await bcrypt.hash(password, 10);
        await User.findByIdAndUpdate(payload._id, { password: hashedPassword });

        res.status(200).json({ message: 'Password reset successfully' });
    } catch (err) {
        if (err.name === 'TokenExpiredError')
            return res.status(400).json({ message: 'Reset link has expired. Please request a new one.' });
        res.status(400).json({ message: 'Invalid or expired reset token' });
    }
});

module.exports = authRouter;


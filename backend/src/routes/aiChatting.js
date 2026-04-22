const express = require('express');
const aiRouter = express.Router();
const userMiddleware = require("../middleware/userMiddleware");
const solveDoubt = require('../controllers/solveDoubt');
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const Groq = require('groq-sdk');

const aiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    keyGenerator: (req) => req.result?._id?.toString() || ipKeyGenerator(req),
    handler: (req, res) => res.status(429).json({ message: 'Too many AI requests. Please wait a minute.' })
});

aiRouter.post('/chat', userMiddleware, aiLimiter, solveDoubt);

// AI Editorial — generates a written editorial for a problem
aiRouter.post('/editorial', userMiddleware, async (req, res) => {
    try {
        const { title, description, difficulty, tags, visibleTestCases } = req.body;
        if (!title || !description) return res.status(400).json({ message: 'Missing problem data' });

        const groq = new Groq({ apiKey: process.env.GROQ_KEY });

        const prompt = `You are an expert DSA instructor. Write a clear, detailed editorial for this coding problem.

Problem: ${title}
Difficulty: ${difficulty}
Topic: ${tags}
Description: ${description}
Examples: ${JSON.stringify(visibleTestCases?.slice(0, 2))}

Write the editorial in this exact format:

## Intuition
[Explain the key insight to solve this problem in 2-3 sentences]

## Approach
[Step by step explanation of the algorithm]

## Complexity Analysis
**Time Complexity:** O(?) — explain why
**Space Complexity:** O(?) — explain why

## Key Takeaway
[One sentence summary of what makes this solution efficient]

Keep it concise, clear and educational. Use simple language.`;

        const response = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.5,
            max_tokens: 800
        });

        res.status(200).json({ editorial: response.choices[0].message.content });
    } catch (err) {
        console.error('Editorial error:', err.message);
        res.status(500).json({ message: 'Failed to generate editorial' });
    }
});

// AI Code Review — reviews submitted code after accept/reject
aiRouter.post('/code-review', userMiddleware, async (req, res) => {
    try {
        const { code, language, title, description, accepted, runtime, memory } = req.body;
        if (!code || !title) return res.status(400).json({ message: 'Missing data' });

        const groq = new Groq({ apiKey: process.env.GROQ_KEY });

        const prompt = `You are an expert software engineer and DSA coach. Review this code submission.

Problem: ${title}
Description: ${description}
Language: ${language}
Result: ${accepted ? 'Accepted' : 'Wrong Answer/Error'}
${accepted ? `Runtime: ${runtime}s | Memory: ${memory}KB` : ''}

Code:
\`\`\`${language}
${code}
\`\`\`

Write a concise code review in this exact format:

## Correctness
[One sentence about whether the approach is correct and why]

## Time Complexity
**O(?)** — [brief explanation]

## Space Complexity
**O(?)** — [brief explanation]

## Code Quality
[2-3 sentences about readability, naming, style]

## Optimization
[Most important improvement suggestion, or "Your solution is already optimal" if nothing to improve]

## Alternative Approach
[One alternative method in 1-2 sentences, or skip if not applicable]

Be direct, specific, and educational. Keep each section brief.`;

        const response = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.4,
            max_tokens: 700
        });

        res.status(200).json({ review: response.choices[0].message.content });
    } catch (err) {
        console.error('Code review error:', err.message);
        res.status(500).json({ message: 'Failed to generate code review' });
    }
});

module.exports = aiRouter;

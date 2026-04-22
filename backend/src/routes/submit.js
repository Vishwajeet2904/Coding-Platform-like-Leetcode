
const express = require('express');
const submitRouter = express.Router();
const userMiddleware = require("../middleware/userMiddleware");
const {submitCode,runCode} = require("../controllers/userSubmission");
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

const submitLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 10,
    keyGenerator: (req) => req.result?._id?.toString() || ipKeyGenerator(req),
    handler: (req, res) => res.status(429).json({ message: 'Too many submissions. Please wait a minute.' })
});

const runLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    keyGenerator: (req) => req.result?._id?.toString() || ipKeyGenerator(req),
    handler: (req, res) => res.status(429).json({ message: 'Too many run requests. Please wait a minute.' })
});

submitRouter.post("/submit/:id", userMiddleware, submitLimiter, submitCode);
submitRouter.post("/run/:id", userMiddleware, runLimiter, runCode);

module.exports = submitRouter;

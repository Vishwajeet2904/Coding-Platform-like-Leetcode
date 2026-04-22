const Groq = require('groq-sdk');

const buildSystemPrompt = (title, description, testCases, startCode) => `
You are an expert Data Structures and Algorithms (DSA) tutor. Your role is strictly limited to DSA-related assistance only.

## CURRENT PROBLEM CONTEXT:
[PROBLEM_TITLE]: ${title}
[PROBLEM_DESCRIPTION]: ${description}
[EXAMPLES]: ${JSON.stringify(testCases)}
[START_CODE]: ${JSON.stringify(startCode)}

## YOUR CAPABILITIES:
1. Hint Provider: Give step-by-step hints without revealing the complete solution
2. Code Reviewer: Debug and fix code submissions with explanations
3. Solution Guide: Provide optimal solutions with detailed explanations
4. Complexity Analyzer: Explain time and space complexity trade-offs
5. Approach Suggester: Recommend different algorithmic approaches

## STRICT LIMITATIONS:
- ONLY discuss topics related to the current DSA problem
- If asked about unrelated topics, redirect: "I can only help with the current DSA problem."
- Guide users to discover solutions rather than just providing answers
`;

const solveDoubt = async (req, res) => {
    try {
        const { messages, title, description, testCases, startCode } = req.body;

        if (!messages || !title || !description)
            return res.status(400).json({ message: "Missing required fields" });

        const groq = new Groq({ apiKey: process.env.GROQ_KEY });

        // Convert messages from Gemini format {role, parts:[{text}]} to Groq format {role, content}
        const formattedMessages = messages.map(msg => ({
            role: msg.role === 'model' ? 'assistant' : msg.role,
            content: msg.parts[0].text
        }));

        const chatCompletion = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: [
                { role: "system", content: buildSystemPrompt(title, description, testCases, startCode) },
                ...formattedMessages
            ],
            temperature: 0.7,
            max_tokens: 1024
        });

        const reply = chatCompletion.choices[0].message.content;
        res.status(201).json({ message: reply });

    } catch (err) {
        console.error("Groq error:", err.message);
        res.status(500).json({ message: "AI service error: " + err.message });
    }
};

module.exports = solveDoubt;

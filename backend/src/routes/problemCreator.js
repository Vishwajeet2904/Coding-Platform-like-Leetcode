const express = require('express');

const problemRouter =  express.Router();
const adminMiddleware = require("../middleware/adminMiddleware");
const {createProblem,updateProblem,deleteProblem,getProblemById,getAllProblem,solvedAllProblembyUser,submittedProblem} = require("../controllers/userProblem");
const userMiddleware = require("../middleware/userMiddleware");


// Create
problemRouter.post("/create",adminMiddleware ,createProblem);
problemRouter.put("/update/:id",adminMiddleware, updateProblem);
problemRouter.delete("/delete/:id",adminMiddleware, deleteProblem);


problemRouter.get("/problemById/:id",userMiddleware,getProblemById);
problemRouter.get("/getAllProblem",userMiddleware, getAllProblem);
problemRouter.get("/problemSolvedByUser",userMiddleware, solvedAllProblembyUser);
problemRouter.get("/submittedProblem/:pid",userMiddleware,submittedProblem);

// Daily challenge — deterministic: pick problem based on day of year
problemRouter.get("/daily", userMiddleware, async (req, res) => {
    try {
        const problems = await require('../models/problem').find({}).select('_id title difficulty tags');
        if(!problems.length) return res.status(404).json({ message: 'No problems available' });
        const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
        const daily = problems[dayOfYear % problems.length];
        res.status(200).json(daily);
    } catch(err) {
        res.status(500).json({ message: 'Server error' });
    }
});


module.exports = problemRouter;

// fetch
// update
// delete 

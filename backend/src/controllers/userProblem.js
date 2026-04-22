const {getLanguageById,submitBatch,submitToken} = require("../utils/problemUtility");
const Problem = require("../models/problem");
const User = require("../models/user");
const Submission = require("../models/submission");
const SolutionVideo = require("../models/solutionVideo");
const redisClient = require("../config/redis");

const CACHE_TTL = 300; // 5 minutes

const createProblem = async (req,res)=>{
   
  const {title,description,difficulty,tags,
        visibleTestCases,hiddenTestCases,startCode,
        referenceSolution, problemCreator
    } = req.body;

    try{
      for(const {language,completeCode} of referenceSolution){
        const languageId = getLanguageById(language);
        const submissions = visibleTestCases.map((testcase)=>({
            source_code:completeCode,
            language_id: languageId,
            stdin: testcase.input,
            expected_output: testcase.output
        }));
        const submitResult = await submitBatch(submissions);
        const resultToken = submitResult.map((value)=> value.token);
        const testResult = await submitToken(resultToken);
        console.log(testResult);
        for(const test of testResult){
          if(test.status_id!=3) return res.status(400).send("Error Occured");
        }
      }

      const userProblem = await Problem.create({ ...req.body, problemCreator: req.result._id });

      // Invalidate cache
      await redisClient.del('problems:all');

      res.status(201).send("Problem Saved Successfully");
    }
    catch(err){
        res.status(400).send("Error: "+err);
    }
}

const updateProblem = async (req,res)=>{
    
  const {id} = req.params;
  const {title,description,difficulty,tags,
    visibleTestCases,hiddenTestCases,startCode,
    referenceSolution, problemCreator
   } = req.body;

  try{

     if(!id){
      return res.status(400).send("Missing ID Field");
     }

    const DsaProblem =  await Problem.findById(id);
    if(!DsaProblem)
    {
      return res.status(404).send("ID is not persent in server");
    }
      
    for(const {language,completeCode} of referenceSolution){
         

      // source_code:
      // language_id:
      // stdin: 
      // expectedOutput:

      const languageId = getLanguageById(language);
        
      // I am creating Batch submission
      const submissions = visibleTestCases.map((testcase)=>({
          source_code:completeCode,
          language_id: languageId,
          stdin: testcase.input,
          expected_output: testcase.output
      }));


      const submitResult = await submitBatch(submissions);
      // console.log(submitResult);

      const resultToken = submitResult.map((value)=> value.token);

      // ["db54881d-bcf5-4c7b-a2e3-d33fe7e25de7","ecc52a9b-ea80-4a00-ad50-4ab6cc3bb2a1","1b35ec3b-5776-48ef-b646-d5522bdeb2cc"]
      
     const testResult = await submitToken(resultToken);

    //  console.log(testResult);

     for(const test of testResult){
      if(test.status_id!=3){
       return res.status(400).send("Error Occured");
      }
     }

    }


  const newProblem = await Problem.findByIdAndUpdate(id , {...req.body}, {runValidators:true, new:true});

  // Invalidate cache
  await redisClient.del('problems:all');
  await redisClient.del(`problem:${id}`);

  res.status(200).send(newProblem);
  }
  catch(err){
      res.status(500).send("Error: "+err);
  }
}

const deleteProblem = async(req,res)=>{

  const {id} = req.params;
  try{
     
    if(!id)
      return res.status(400).send("ID is Missing");

   const deletedProblem = await Problem.findByIdAndDelete(id);

   if(!deletedProblem)
    return res.status(404).send("Problem is Missing");

   // Invalidate cache
   await redisClient.del('problems:all');
   await redisClient.del(`problem:${id}`);

   res.status(200).send("Successfully Deleted");
  }
  catch(err){
     
    res.status(500).send("Error: "+err);
  }
}


const getProblemById = async(req,res)=>{
  const {id} = req.params;
  try{
    if(!id) return res.status(400).send("ID is Missing");

    // Check cache
    const cached = await redisClient.get(`problem:${id}`);
    if(cached) return res.status(200).send(JSON.parse(cached));

    const getProblem = await Problem.findById(id).select('_id title description difficulty tags visibleTestCases startCode referenceSolution');
    if(!getProblem) return res.status(404).send("Problem is Missing");

    const videos = await SolutionVideo.findOne({problemId:id});
    const responseData = videos
      ? { ...getProblem.toObject(), secureUrl: videos.secureUrl, thumbnailUrl: videos.thumbnailUrl, duration: videos.duration }
      : getProblem;

    await redisClient.setEx(`problem:${id}`, CACHE_TTL, JSON.stringify(responseData));
    res.status(200).send(responseData);
  }
  catch(err){
    res.status(500).send("Error: "+err);
  }
}

const getAllProblem = async(req,res)=>{
  try{
    // Check cache
    const cached = await redisClient.get('problems:all');
    if(cached) return res.status(200).send(JSON.parse(cached));

    const getProblem = await Problem.find({}).select('_id title difficulty tags');
    if(getProblem.length==0) return res.status(404).send("Problem is Missing");

    await redisClient.setEx('problems:all', CACHE_TTL, JSON.stringify(getProblem));
    res.status(200).send(getProblem);
  }
  catch(err){
    res.status(500).send("Error: "+err);
  }
}


const solvedAllProblembyUser =  async(req,res)=>{
   
    try{
       
      const userId = req.result._id;

      const user =  await User.findById(userId).populate({
        path:"problemSolved",
        select:"_id title difficulty tags"
      });
      
      res.status(200).send(user.problemSolved);

    }
    catch(err){
      res.status(500).send("Server Error");
    }
}

const submittedProblem = async(req,res)=>{

  try{
     
    const userId = req.result._id;
    const problemId = req.params.pid;

   const ans = await Submission.find({userId,problemId});
  
  if(ans.length==0)
    return res.status(200).send("No Submission is present");

  return res.status(200).send(ans);

  }
  catch(err){
     res.status(500).send("Internal Server Error");
  }
}



module.exports = {createProblem,updateProblem,deleteProblem,getProblemById,getAllProblem,solvedAllProblembyUser,submittedProblem};



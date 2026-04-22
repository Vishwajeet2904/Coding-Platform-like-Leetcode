const redisClient = require("../config/redis");
const User =  require("../models/user")
const validate = require('../utils/validator');
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken');
const Submission = require("../models/submission");
const { sendOTPEmail } = require('../utils/emailService');

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

const register = async (req,res)=>{
    try{
      validate(req.body); 
      const {firstName, emailId, password} = req.body;

      req.body.password = await bcrypt.hash(password, 10);
      req.body.role = 'user';
      req.body.isVerified = false;

      const user = await User.create(req.body);

      // Generate OTP and store in Redis for 10 minutes
      const otp = generateOTP();
      await redisClient.setEx(`otp:${emailId}`, 600, otp);

      // Send OTP email
      await sendOTPEmail(emailId, otp, firstName);

      res.status(201).json({
        needsVerification: true,
        emailId,
        message: 'OTP sent to your email'
      });
    }
    catch(err){
        res.status(400).send("Error: "+err);
    }
}


const login = async (req,res)=>{

    try{
        const {emailId, password} = req.body;

        if(!emailId)
            throw new Error("Invalid Credentials");
        if(!password)
            throw new Error("Invalid Credentials");

        const user = await User.findOne({emailId});

        if(!user)
            throw new Error("Invalid Credentials");

        const match = await bcrypt.compare(password,user.password);

        if(!match)
            throw new Error("Invalid Credentials");

        if(!user.isVerified)
            return res.status(403).json({ needsVerification: true, emailId: user.emailId, message: 'Please verify your email first' });

        const reply = {
            firstName: user.firstName,
            emailId: user.emailId,
            _id: user._id,
            role: user.role,
            points: user.points || 0,
            streak: user.streak || 0,
        }

        const token =  jwt.sign({_id:user._id , emailId:emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
        res.cookie('token',token,{maxAge: 60*60*1000});
        res.status(201).json({
            user:reply,
            message:"Loggin Successfully"
        })
    }
    catch(err){
        res.status(401).send("Error: "+err);
    }
}


// logOut feature

const logout = async(req,res)=>{

    try{
        const {token} = req.cookies;
        const payload = jwt.decode(token);


        await redisClient.set(`token:${token}`,'Blocked');
        await redisClient.expireAt(`token:${token}`,payload.exp);
    //    Token add kar dung Redis ke blockList
    //    Cookies ko clear kar dena.....

    res.cookie("token",null,{expires: new Date(Date.now())});
    res.send("Logged Out Succesfully");

    }
    catch(err){
       res.status(503).send("Error: "+err);
    }
}


const adminRegister = async(req,res)=>{
    try{
      if(req.result.role!='admin')
        throw new Error("Invalid Credentials");  
      validate(req.body); 
      const {firstName, emailId, password}  = req.body;

      req.body.password = await bcrypt.hash(password, 10);
    //
    
     const user =  await User.create(req.body);
     const token =  jwt.sign({_id:user._id , emailId:emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
     res.cookie('token',token,{maxAge: 60*60*1000});
     res.status(201).send("User Registered Successfully");
    }
    catch(err){
        res.status(400).send("Error: "+err);
    }
}

const deleteProfile = async(req,res)=>{
  
    try{
       const userId = req.result._id;
      
    // userSchema delete
    await User.findByIdAndDelete(userId);

    // Submission se bhi delete karo...
    
    // await Submission.deleteMany({userId});
    
    res.status(200).send("Deleted Successfully");

    }
    catch(err){
      
        res.status(500).send("Internal Server Error");
    }
}


const verifyOTP = async (req, res) => {
    try {
        const { emailId, otp } = req.body;
        if (!emailId || !otp) return res.status(400).json({ message: 'Email and OTP required' });

        const storedOTP = await redisClient.get(`otp:${emailId}`);
        if (!storedOTP) return res.status(400).json({ message: 'OTP expired. Please request a new one.' });
        if (storedOTP !== otp) return res.status(400).json({ message: 'Invalid OTP' });

        // Mark user as verified
        const user = await User.findOneAndUpdate({ emailId }, { isVerified: true }, { new: true });
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Delete OTP from Redis
        await redisClient.del(`otp:${emailId}`);

        // Log in the user
        const token = jwt.sign({ _id: user._id, emailId, role: user.role }, process.env.JWT_KEY, { expiresIn: 60 * 60 });
        const reply = {
            firstName: user.firstName,
            emailId: user.emailId,
            _id: user._id,
            role: user.role,
            points: user.points || 0,
            streak: user.streak || 0,
        };

        res.cookie('token', token, { maxAge: 60 * 60 * 1000 });
        res.status(200).json({ user: reply, message: 'Email verified successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

const resendOTP = async (req, res) => {
    try {
        const { emailId } = req.body;
        if (!emailId) return res.status(400).json({ message: 'Email required' });

        const user = await User.findOne({ emailId });
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (user.isVerified) return res.status(400).json({ message: 'Email already verified' });

        const otp = generateOTP();
        await redisClient.setEx(`otp:${emailId}`, 600, otp);
        await sendOTPEmail(emailId, otp, user.firstName);

        res.status(200).json({ message: 'OTP resent successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {register, login, logout, adminRegister, deleteProfile, verifyOTP, resendOTP};
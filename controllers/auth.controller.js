import mongoose from "mongoose"
import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { JWT_EXPIRES, JWT_SECRET } from "../config/env.js";

export const SignUp = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email }).session(session);
    if (existingUser) {
      session.abortTransaction();
      session.endSession();
      return res.status(409).json({ message: "User already exists" });
    }

    //hashing password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
    });
    await newUser.save({ session });
    const token = jwt.sign(
      { userId: newUser._id },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES || "1d" }
    );
    await session.commitTransaction();
    session.endSession();
    res.status(201).json({ message: "User created successfully", token });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ message: "Internal server error" });
  }
}



  export const signIn = async (req, res, next) => {
try{
 const { name,email, password } = req.body;

 const user = await User.findOne({email});
 if (!user){
   return res.status(404).json({message : "user not found"})
 }
 const isMatch = await bcrypt.compare(password, user.password);
 if (!isMatch){
   return res.status(400).json({message : "Invalid password"})
 }
 const token = jwt.sign(
   { userId: user._id },
   JWT_SECRET,
   { expiresIn: JWT_EXPIRES || "1d" }
 );
 res.status(200).json({ message: "User signed in successfully", token });     
}catch(err){
  res.status(500).json({ message: "Internal server error" }); 
  }
}

  export const signOut = async (req, res, next) => {
  try{
    res.status(200).json({ message: "User signed out successfully" });
  }
  catch(err){
    res.status(500).json({ message: "Internal server error" });
  }
}

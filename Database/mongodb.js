import mongoose from 'mongoose';
import { DB_URL } from '../config/env.js';

if(!DB_URL){
    throw new Error('DB_URL is not defined in environment variables .env.<developement/production>.local');
}

const connectDB = async () => {
 try{
    await mongoose.connect(DB_URL);
    console.log('MongoDB connected successfully');
 } catch (err){
    console.log('error in connecting the database', err)
 }
}


export default connectDB; 
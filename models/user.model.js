import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    unique: true,
    required: [true , 'UserName is required '],
  },
  email: {
    type: String,
    required: [true , 'Email is required '],
    unique: true,
    lowercase: true,
    match : [/\S+@\S+\.\S+/, 'Please use a valid email address '],  

  },
  password: {
    type: String,
    required: [true , 'Password is required '],
    minlength: [6 , 'Password must be at least 6 characters long '],

  },
}, {
  timestamps: true,
});

export const User = mongoose.model('User', userSchema);

export default User;
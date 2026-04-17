import jwt from "jsonwebtoken"; 
import { JWT_SECRET } from "../config/env.js";
import User from "../models/user.model.js";



const authMiddleware = async (req, res, next) => {
  try {
    let token = req.headers.authorization || req.cookies?.token;
    if (!token) {
      return res.status(401).json({ message: "No token provided , access denied" });
    }

    if(token.startsWith("Bearer ")){
      token = token.slice(7).trim();
    }

    const decrypted = jwt.verify(token, JWT_SECRET);

    const user = await User.findById(decrypted.userId).select("-password");
    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    req.user = user;
    next();
  } catch(err) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

export default authMiddleware ;

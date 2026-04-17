import { Router } from "express";
import { getUsers, getUserById } from "../controllers/user.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
const userRouter = Router();



userRouter.get('/', authMiddleware, getUsers) 
userRouter.get('/:id', authMiddleware,  getUserById)  
export default userRouter;

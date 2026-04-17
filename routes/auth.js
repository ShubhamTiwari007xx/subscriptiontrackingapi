import { Router } from "express";
import { SignUp } from "../controllers/auth.controller.js";
import { signIn } from "../controllers/auth.controller.js";
import { signOut } from "../controllers/auth.controller.js";
const authRouter = Router();

authRouter.get("/", (req, res) => res.send({title : " Sign up "}))
authRouter.get("/signin", (req, res) => res.send({title : " Sign in the account "}))
authRouter.get("/signout", (req, res) => res.send({title : " Sign out from the account "}))
authRouter.get('/signup', (req, res) => res.send({title : " Sign up "}))
authRouter.post("/signup", SignUp)
authRouter.post("/signin", signIn)
authRouter.post("/signout", signOut)
export default authRouter;




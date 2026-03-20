
import {signup,login} from "../controllers/auth.controller.js"
import express from "express";


const authRoutes = express.Router();

authRoutes.post("/signup",signup);
authRoutes.post("/login",login)

export default authRoutes
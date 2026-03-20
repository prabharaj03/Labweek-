import { loginSchema, signupSchema } from "../schema/auth.schema.js"
import * as authService from "../services/auth.service.js"


export const signup = async(req,res)=>{
    try{
        const validatedData = signupSchema.parse(req.body);
        const user =await authService.signupUser(validatedData);
         
        res.status(201).json({
            message: "User created successfully",
            user
        })
    } catch (error){
        res.status(400).json({
            message:error.message
        })
    }
}
export const login = async (req,res) =>{
    try{
        const validatedData = loginSchema.parse(req.body)
        const result = await authService.loginUser(validatedData);

        res.json({
            message:"login Successful",
            token: result.token,
            user:result.user
        })
    } catch(error){
        res.status(400).json({
            message:error.message
        })
    }
}
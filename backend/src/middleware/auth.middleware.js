import { verifyToken } from "../utils/jwt.js";

export const authenticate = (req, res, next)=>{
    try{
        const authHeader = req.headers.authorization;

        if(!authHeader){
            return res.status(401).json({
                message: "Authentication required. please provide a token in the Authorization header"
            })
        }

        const token = authHeader.startsWith('Bearer')
            ? authHeader.slice(7)
            : authHeader;


        const verification = verifyToken(token)

        if(!verification.success){
            return res.status(401).json({
                message:verification.error
            })
        }

        req.user = verification.user
        next();
    } catch(error){
        return res.status(401).json({
            message:"Authentication failed",
            error:error.message
        })
    }
}

export const requireAdmin =(req,res,next)=>{
    try{

        if(!req.user){
            return res.status(401).json({
                message:"Authentication required"
            })
        }

        if(req.user.role !=="admin"){
            return res.status(403).json({
                message:"Access Denied Admin privileges required",
                userRole:req.user.role
            })
        }
        next()

    } catch(error){
        return res.status(403).json({
            message:"Authendication failed",
            error:error.message
        })
    }
}

export const requireCustomer =(req,res,next)=>{
    try{
        if(!req.user){
            return res.status(401).json({
                message:"Authentication required"
            })
        }

        if(req.user.role !=="customer"){
            return res.status(403).json({
                message:"Access Denied. Customer privileges required",
                userRole: req.user.role
            })
        }

        next()
    } catch(error){
        return res.status(403).json({
            message:"Authorization failed",
            error:error.message
        })
    }
}
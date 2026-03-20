import jwt from "jsonwebtoken";

export const generateToken = (user)=>{

    return jwt.sign(
        {
            id:user.id,
            role:user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn:"4h"
        }
    )
}

export const verifyToken = (token) =>{
    try{
        if(!token){
            throw new Error("No token provided")
        }

        const cleanToken = token.startsWith('Bearer')?token.slice(7):token
        const decoded = jwt.verify(cleanToken,process.env.JWT_SECRET)

        return{
            success:true,
            user:decoded
        }
    } catch(error){
        return {
            success:false,
            error: error.message === "jwt expired"
                ?"Token has expired. please login again"
                :"Invalid token. please provide a valid authentication token"
        }
    }
}
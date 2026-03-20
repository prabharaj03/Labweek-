import * as userRepo from "../repositories/user.repository.js"
import bcrypt from "bcrypt"
import { generateToken } from "../utils/jwt.js";



export const signupUser = async(data) =>{
    const {name,email,password}=data;
    const existingUser = await userRepo.findUserByEmail(email);

    if(existingUser){
        throw new Error("User is already exists");
    }

    const hashedPassword = await bcrypt.hash(password,10);

    const role_id =1;
    const user =await userRepo.createUser(
        name,
        email,
        hashedPassword,
        role_id
    )
    return user;
}

export const loginUser =async(data) =>{
    const {email,password} =data
    const user =await userRepo.findUserByEmail(email);

    if(!user){
        throw new Error("User not found")
    }

    const isMatch = await bcrypt.compare(password,user.password)

    if(!isMatch){
        throw new Error("Invalid credentials")
    }

    const token = generateToken({
        id: user.id,
        role:user.role_name
    })

    return{
        token,
        user:{
            id:user.id,
            email:user.email,
            role:user.role_name
        }
    }
}
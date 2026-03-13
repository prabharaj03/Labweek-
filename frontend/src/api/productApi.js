
import axiosInstance from "../services/axiosInstance.js";

export const addProduct = async(payload)=>{
    const response = await axiosInstance.post("/add_product",payload)
    return response;
}
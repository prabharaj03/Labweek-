
import * as cartService from "../services/cart.service.js"


export const getCart =async(req,res)=>{
    try{
        const userId= req.user.id;
        const cart=await cartService.getUserCart(userId);
        res.json({
            message:"Cart retrived successfully",
            cart
        })
    }
    catch(error){
        res.status(400).json({
            message:error.message
        })
    }
}

export const addToCart = async(req,res)=>{
    try{
        const userId = req.user.id;
        console.log(userId)
        const {product_id,quantity=1}=req.body;

        if(!product_id){
            return res.status(400).json({
                message:"product_id is required"
            })
        }

        const cart =await cartService.addProductToCart(userId,product_id,quantity)

        res.status(201).json({
            message:"Product added to cart successfully",
            cart
        })
    } catch(error){
        res.status(400).json({
            message:error.message
        })
    }
}


export const updateCart =async(req,res)=>{
    try{
        const userId = req.user.id;
        const {product_id,quantity}= req.body;
        
        if(!product_id|| !quantity){
            return res.status(400).json({
                message:"Product_id and quantity are required"
            })
        }

        const cart = await cartService.updateCartItem(userId,product_id,quantity)

        res.json({
            message:"Cart updated successfully",
            cart
        })
    } catch(error){
        res.status(400).json({
            message:error.message
        })
    }
}

export const removeFromCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const { product_id } = req.params;

        const cart = await cartService.removeCartItem(userId, product_id);

        res.json({
            message: "Item removed from cart",
            cart
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};
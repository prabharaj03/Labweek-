import { cart_items } from "../../queries.js"
import * as cartRepo from "../repositories/cart.repository.js"



export const getUserCart = async (userId)=>{
    const cartItems = await cartRepo.getCartWithItems(userId)

    if(cartItems.length===0 || !cartItems[0].item_id){
        return{
            cart_id:cartItems[0]?.cart_id || null,
            items:[],
            total:0
        }
    }
    const total= cartItems.reduce((sum,item)=>sum + parseFloat(item.subtotal),0)

    return{
        cart_id:cartItems[0].cart_id,
        items: cartItems.map(item=>({
            item_id:item.item_id,
            product_id:item.product_id,
            name:item.name,
            description:item.description,
            price:parseFloat(item.price),
            quantity:item.quantity,
            subtotal:parseFloat(item.subtotal),
            image_url:item.image_url
        })),
        total: parseFloat(total.toFixed(2))
    }
}

export const addProductToCart = async (userId,productId,quantity)=>{
    if(quantity<=0){
        throw new Error("Quantity must be greater than 0");
    }
    const cart = await cartRepo.getOrCreateCart(userId);
    await cartRepo.addItemsToCart(cart.id,productId,quantity)
    return getUserCart(userId)
}

export const updateCartItem = async(userId,productId,quantity)=>{
    if(quantity<=0){
        throw new Error("Quantity must be greater than 0");
    }

    const cart = await cartRepo.getOrCreateCart(userId);
    await cartRepo.updateCartItemQuantity(cart.id,productId,quantity)

    return getUserCart(userId)
}


export const removeCartItem =async(userId,productId)=>{
    const cart = await cartRepo.getOrCreateCart(userId)
    await cartRepo.removeCartItem(cart.id,productId);
    return getUserCart(userId)
}

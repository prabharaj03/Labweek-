import { useState } from "react"
import { addProduct } from "../api/productApi.js"

const intialState ={
        name:"",
        description:"",
        price:"",
        stock:"",
        category:"",
        image_url:"",
    }
const ProductForm=()=>{
    const [product,setProduct]=useState(intialState)


const handleChange=(e)=>{
    setProduct({
        ...product,
        [e.target.name]:e.target.value
    })
}

const  handleSubmit= async (e)=>{
    e.preventDefault();
    try {
        await addProduct(product)
        setProduct(intialState)
    } catch (error) {
        alert("Failed to add product")
        console.log(error)
    }
}

return(
    <form onSubmit={handleSubmit}>
        <input name="name" placeholder="Name" value={product.name} onChange={handleChange} required/>
        <br/>
        <textarea name="description" placeholder="Description" value={product.description} onChange={handleChange} />
        <br/>
        <input type="number" name="price" placeholder="Price" value={product.price} onChange={handleChange}/>
        <br/>
        <input type="number" name="stock" placeholder="Stock" value={product.stock} onChange={handleChange}/>
        <br/>
        <input name="category" placeholder="Category" value={product.category} onChange={handleChange}/>
        <br/>
        <input name="image_url" placeholder="Image URL" value={product.image_url} onChange={handleChange}/>
        <br/>
        <button type="submit">Submit</button>


    </form>
)}

export default ProductForm
import { useState } from "react"
import ProductForm from "../src/components/ProductForm.jsx";


const AddproductPage =()=>{
    const [showForm,setShowForm]=useState(false);
    return(
        <div style={{padding:"20px"}}>
            <h2>Add product</h2>
            <button onClick={()=>setShowForm(!showForm)}>Add new product</button>
            {showForm && <ProductForm/>}
        </div>
    )
}
export default AddproductPage;
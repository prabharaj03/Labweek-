import express from "express";
import * as dotenv from "dotenv"
import { addproduct } from "./add_product.js";
import { get_products } from "./get_all_products.js";
import cors from "cors"

dotenv.config()
const app = express()
app.use(express.json())

app.use(cors({
    origin:"http://localhost:5173",
    methods:["GET","POST","PUT","DELETE"],
    credentials:true
}))


app.listen(process.env.port,process.env.host,()=>{
    console.log(`The server is successfully running in ${process.env.host}:${process.env.port}`)
})

app.get('/',(req,res)=>{
    res.send(`Server is running successfully `)
})
app.post('/add_product', addproduct)
app.get('/products',get_products)
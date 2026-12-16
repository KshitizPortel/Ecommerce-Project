import express from 'express'
import type {Application,Request,Response} from 'express'
import './init.js'

import sequelize, { connectDB } from './connection/connect.js'
import userroute from './routes/route.js'
import adminseeder from './adminseeder.js'
import productroute from './routes/productroute.js'
import catergoryclass from './controllers/catergorycontroller.js'
import catergoryroute from './routes/catergoryroute.js'
import cartroute from './routes/cartroute.js'
import orderroute from './routes/orderroute.js'
import cors from 'cors'
import { Server } from 'socket.io'
import { promisify } from 'util'
import jwt from 'jsonwebtoken'
import User from './connection/models/model.js'

const app:Application=express()
app.use(express.json())

app.use(cors({
        origin:["http://localhost:5173","http://localhost:5174","https://ecommerce-admin-dashboard-black.vercel.app/","https://myecommerce-customer.vercel.app/"]
}))

// using the routes:
app.use("",userroute)               // http://localhost:3000/register
app.use("/admin/product",productroute)
app.use("/admin/catergory",catergoryroute)
app.use("/customer/cart",cartroute)
app.use("/customer/order",orderroute)

// calling connectDB

await connectDB()
// calling admin seeder
await adminseeder()


const port=process.env.PORT || 3000
const server=app.listen(port,()=>
{
    catergoryclass.addcatergory()
    console.log("Hello from the port 3000")
})

app.get('/',(req,res)=>
{
    res.status(200).json({
        "message":"Backend is running sucessfully"
    })
})
const io=new Server(server,{
    cors:{
        origin:["http://localhost:5173","http://localhost:5174","https://ecommerce-admin-dashboard-black.vercel.app/","https://myecommerce-customer.vercel.app/"]
    }
})

let onlineusers:any=[]
const addtoonlineusers=(userid:string,role:string,socketid:string)=>
{
    onlineusers=onlineusers.filter((user:any)=>{
        return user.userid!==userid
    })
    onlineusers.push({userid,role,socketid})
}

io.on("connection",async (socket)=>
{
    console.log("client connected")
    const {token}=socket.handshake.auth
    try
    {
        if(token)
        {
            //@ts-ignore
            const decoded=await promisify(jwt.verify)(token,process.env.SECRET_KEY)
            //@ts-ignore
            const userdata=await User.findByPk(decoded.id)
            if(userdata)
            {
                addtoonlineusers(userdata.id,userdata.role,socket.id)
            }
        }
    }
        catch (error: any) {

        if (error.name === "TokenExpiredError") {
            console.log("Socket connection rejected: Token expired")
        }
        else if (error.name === "JsonWebTokenError") {
            console.log("Socket connection rejected: Invalid token")
        }
        else {
            console.log("Socket authentication error:", error)
        }

        socket.disconnect(true)
        return
    }
    
    socket.on("updateorderstatus",(data)=>
    {
        const {orderid,userid,status}=data
        const finduser=onlineusers.find((user:any)=>{
            return user.userid==userid 
        })
        if(finduser)
        {
           io.to(finduser.socketid).emit("statusupdated",{status,orderid})
        }
    })

    socket.on("updatepaymentstatus",(data)=>
    {
        const {userid,paymentstatus,orderid}=data
        const finduser=onlineusers.find((user:any)=>{
            return user.userid==userid
        })
        if(finduser)
        {
            io.to(finduser.socketid).emit("paymentstatusupdated",{
                paymentstatus,orderid
            })
        }
    })


})


// app.get("/",(req:Request,res:Response)=>
// {
//     res.send("This is our requested data")
// })   
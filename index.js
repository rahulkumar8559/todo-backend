import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import { collectionName, connection } from './dbconfig.js';

const app = express();
app.use(cors({
    origin:'http://localhost:5173',
    credentials:true
}))
app.use(cookieParser());

app.use(express.json())

app.post("/add-task", verifyJWTToken, async (req, resp) => {
    const db = await connection()
    const collection = db.collection(collectionName);
    const result = await collection.insertOne(req.body);
    if (result) {
        resp.send({ message: "new task Added", success: true, result })
    } else {
        resp.send({ message: "task not Added", success: false })
    }

})

app.get("/task", verifyJWTToken, async (req, resp) => {
    const db = await connection()
    console.log("cookie test",req.cookies['token'])
    const collection = db.collection(collectionName);
    const result = await collection.find().toArray();
    if (result) {
        resp.send({ message: "task list fatched", success: true, result })
    } else {
        resp.send({ message: "error", success: false })
    }

})



app.put("/update-task", verifyJWTToken, async (req, resp) => {
    const db = await connection()
    const collection = db.collection(collectionName);
    const { _id, ...fields } = req.body;
    const update = { $set: fields }
    console.log(fields)
    const result = await collection.updateOne({ _id: new ObjectId(_id) }, update);
    if (result) {
        resp.send({ message: "task data Updated", success: true, result })
    } else {
        resp.send({ message: "error", success: false })
    }

})
app.get("/task/:id", async (req, resp) => {
    const id = req.params.id
    const db = await connection()
    const collection = db.collection(collectionName);
    const result = await collection.findOne({ _id: new ObjectId(id) });
    if (result) {
        resp.send({ message: "task fatched", success: true, result })
    } else {
        resp.send({ message: "error", success: false })
    }

})
app.delete("/delete/:id", verifyJWTToken, async (req, resp) => {
    const id = req.params.id
    const db = await connection()
    const collection = db.collection(collectionName);
    const result = await collection.deleteOne({ _id: new ObjectId(id) });
    if (result) {
        resp.send({ message: "task deleted", success: true, result })
    } else {
        resp.send({ message: "error", success: false })
    }

})


app.delete("/delete-multiple", verifyJWTToken, async (req, resp) => {
    const ids = req.body;
    const deleteTaskids = ids.map((item) => new ObjectId(item))
    const db = await connection()
    const collection = db.collection(collectionName);
    const result = await collection.deleteMany({ _id: { $in: deleteTaskids } });
    if (result) {
        resp.send({ message: "task deleted", success: true, result })
    } else {
        resp.send({ message: "error", success: false })
    }

})

app.post("/signup", async (req, resp) => {
    const userData = req.body;
    if (userData.email && userData.password) {
        const db = await connection();
        const collection = db.collection('users');
        const result = await collection.insertOne(userData);
        if (result) {
            jwt.sign(userData, 'Google', { expiresIn: '5d' }, (error, token) => {
                resp.send({
                    success: true,
                    msg: 'signup done',
                    token
                })
            })
        }else{
             resp.send({
                    success: false,
                    msg: 'signup not done',
                
                })
        }

    }


    
})
app.post("/login", async (req, resp) => {
    const userData = req.body;
    if (userData.email && userData.password) {
        const db = await connection();
        const collection = db.collection('users');
        const result = await collection.findOne({email:userData.email,password:userData.password});
        if (result) {
            jwt.sign(userData, 'Google', { expiresIn: '5d' }, (error, token) => {
                resp.send({
                    success: true,
                    msg: 'login done',
                    token
                })
            })
        }else{
             resp.send({
                    success: false,
                    msg: 'user not found',
                
                })
        }

    }else{
             resp.send({
                    success: false,
                    msg: 'login not done',
                
                })
        }


    
})

function verifyJWTToken(req,resp,next){
    console.log("verifyJwTToken :-",req.cookies['token']);
    const token =req.cookies['token'];
    jwt.verify(token, 'Google', (error, decoded)=>{
        if(error){
            return resp.send({
                msg:"invalid token",
                success:false
            })
        }
        
        next()
    })
    

}



app.listen(3200)
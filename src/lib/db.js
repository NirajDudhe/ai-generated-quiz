import mongoose from "mongoose"

const database_url = process.env.DATABASE_URL;

if(!database_url){
    throw new Error("Please define Database URL in env file");
}

    let cached = global.mongoose;

if(!cached){
    cached = global.mongoose={
        conn : null,
        promise : null
    }
}

export default async function DBconnect(){
    if(cached.conn){
        console.log("connection was already established.")
        
        return cached.conn;
    }

    if(!cached.promise){
        cached.promise= await mongoose.connect(database_url).then((value)=>(value))
    }
    try {
        cached.conn = await cached.promise
    } catch (error) {
        console.log("Error while connecting to DB :",error)
        cached.promise = null;
        throw error;
        
    }

    return cached.conn;
}
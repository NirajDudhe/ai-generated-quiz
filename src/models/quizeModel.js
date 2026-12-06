import mongoose, { Schema } from "mongoose"

import crypto from "crypto"
import { number } from "zod"




const quizeSchema = new Schema({
    topic: {
        type : String,
        required : true
    },
    difficulty : {
        type : String,
        enum :["easy","medium","hard"],
        required :true
    },
    questions :[
        {   question_id :{
                type : String,
                default : ()=> crypto.randomUUID(),
               
            },
            question : {
                type : String,
                required : true
            },
            options : [
                {
                    Option_id : {
                        type : Number,
                        required : true
                    },
                    text : {
                        type : String,
                        required : true
                    }
                }
            ],
            correctOptionIndex : {
                type : String,
                required : true
            },
            explanation : {
                type : String,
                required : true
            }
        }
    ],
    createdAt :{
        type : Date,
        default : Date.now,
        expires : 60*60
    }
},{
    timestamps : true
}
    
)

export const quizeModel = mongoose.models.Quiz || mongoose.model("Quiz",quizeSchema)
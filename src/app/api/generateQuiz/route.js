import DBconnect from "@/lib/db";
import { quizeModel } from "@/models/quizeModel";
import { generateQuiz } from "@/lib/generateQuiz.js";

import { NextResponse } from "next/server";

export async function POST(req  ){

    try{
  
        await DBconnect();

    const body = await req.json();
    if(!body.topic){
        return NextResponse.json({
            msg : "provide topic"
        },{
            status : 404
        })
    }

  
     const result = await generateQuiz(body.topic ,body.difficulty);

     const questions = result.questions.map((q)=>
       ({
          
          question : q.question,
          correctOptionIndex : q.correctOptionIndex,
          explanation : q.explanation,
          options  : q.options.map((o,index)=>({
            Option_id :index,
            text : o
          }))
   })) 
     
     const QuizObject = {
        topic : result.topic,
        difficulty : result.difficulty,
        questions

     }
      const ans = await quizeModel.create(QuizObject)
     
     return NextResponse.json({
                msg :"quiz generated.",
                quiz_id : ans._id
            
            },{status : 200})


   } catch (error) {
    console.log(error)
    return NextResponse.json({
        msg : "error while creating quize"
    },{status :500})
    
   }
   
}
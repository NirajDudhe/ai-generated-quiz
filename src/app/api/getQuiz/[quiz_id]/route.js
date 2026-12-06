import DBconnect from "@/lib/db";
import { quizeModel } from "@/models/quizeModel";
import { NextResponse } from "next/server";

export async function GET(req ,{params}){
    
try {
        await DBconnect();

            const { quiz_id } = await params;
            
            if(!quiz_id){
                return NextResponse.json({
                    msg : "Send quiz id in route"
                })
            }

            const quiz = await quizeModel.findById(quiz_id)

    return NextResponse.json({
        msg : "successfull",
        quiz_id ,
        topic : quiz.topic, 
        difficulty : quiz.difficulty,
        questions : quiz.questions.map((q)=>
       ({
          question : q.question,
          options  : q.options,
          question_id : q.question_id
   })) 
    },{status : 200})
     
    
} catch (error) {
    console.error("error while getting quiz ",error);
    return NextResponse.json({
        msg : "Server side error while getting quiz"
    },{status : 500})
    
}
}
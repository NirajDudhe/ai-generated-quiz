import DBconnect from "@/lib/db";
import { NextResponse } from "next/server";
import { quizeModel } from "@/models/quizeModel";




async function evalQuiz(questions, selectAnswers) {
    const review = [];
    let correctCount =0;
    let incorrectCount =0;
    let unattemptedCount =0;

    for (const quest of questions) {

        const userAnswer = selectAnswers[quest.question_id]
        // console.log("user anwer for question id : ", quest.question_id, " is :", userAnswer);

        const correctAnswer = quest.correctOptionIndex;
        //loigc;

        const isCorrect = userAnswer ==correctAnswer;
        if(userAnswer === undefined){
            unattemptedCount++;
            review.push({
                ...quest,
                status: "unattempted",
                selectedOptionIndex : null
            })

        }
        else if (isCorrect) {
            correctCount++;
            review.push({
                 ...quest,
                selectedOptionIndex : userAnswer,
                status: "correct",
            })
        }
        else {
           incorrectCount++;
            review.push({
                ...quest,
                selectedOptionIndex : userAnswer,
                status: "incorrect",
            })
        }

    }
    console.log("Evaluation completed..");
    
    return {
        review,
        correctCount,
        incorrectCount,
        unattemptedCount

    };
}

export async function POST(req, { params }) {
    try {
        
         await DBconnect();
        const { quiz_id } = await params;
        const body = await req.json();

       

        if (!body.selectedAnswers) {
            return NextResponse.json({
                msg: "provide topic"
            }, {
                status: 404
            })
        }


        if (!quiz_id) {
            return NextResponse.json({
                msg: "Send quiz id in route"
            })
        }

        const quiz = await quizeModel.findById(quiz_id).lean();


        console.log("evaling quiz result.");
        
        const {incorrectCount ,correctCount ,unattemptedCount,review}  = await evalQuiz(quiz.questions, body.selectedAnswers)
        
        if(review.length==0){
            return NextResponse.json({
                msg : "Logic wrong."
            })
        }
        
     
       console.log("unatt ;" , unattemptedCount)
       console.log("incorrr :", incorrectCount)
       console.log("correct :",correctCount)
       
        
        
        
        return NextResponse.json({
            msg : "Thanks For Participating.",
            review,
            incorrectCount,
            correctCount,
            unattemptedCount
        },{
            status :200
        })

       
    } catch (error) {
        console.log("error :", error)
        return NextResponse.json({
            msg : "Sever side problem while checking quiz."
        })

    }

}
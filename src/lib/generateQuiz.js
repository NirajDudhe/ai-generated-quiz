

import Groq from "groq-sdk"
import { z } from "zod"

const groq =new Groq({
    apiKey : process.env.GROQ_API_KEY,
    
})

export const QuizSchema = z.object({
    topic : z
    .string()
    .describe("The topic on which the quiz is generated."),

    difficulty : z
    .enum(["easy","medium","hard"])
    .describe("The difficulty level of the quiz."),

    questions : z
      .array(z.object({
        question : z
            .string()
            .describe("The quiz question based on the given quiz topic"),

        options : z
            .array(z.string())
            .length(4)
            .describe("Exactly four possible answer choices for the question. Include one correct answer and three plausible incorrect answers."),

        correctOptionIndex : z
            .number()
            .int()
            .min(0)
            .max(3)
            .describe("The zero-based index of the correct answer in the options array. Must be 0, 1, 2, or 3."),

         explanation: z 
            .string()
            .describe( "A clear , concise and short explanation of why the correct answer is correct." )
    })).length(10)
})


export async function generateQuiz(topic ,level) {
     const MAX_RETRIES = 3;

     let validationErrors = "";

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {  
    const response = groq.chat.completions.create({
        messages : [
            {
                role :"system",
                content :`
                You are a quiz generator.

                Generate EXACTLY 10 questions.

                Every question must contain:
                - question
                - options: exactly 4 options
                - correctOptionIndex
                - explanation

                Do not generate fewer than 10 questions.
                Do not generate more than 10 questions.
                Return ONLY valid JSON.
                Do not include markdown, explanations, or json fences.

                Return an object with this structure:
                {
                "topic": "Java",
                "difficulty": "easy",
                "questions": [
                    {
                    "question": "string",
                    "options": ["string", "string", "string", "string"],
                    "correctOptionIndex": 0,
                    "explanation": "string"
                    }
                ]
                }
                
                `
            },
            {
                role : "user",
                content : `generate ${level} quiz on ${topic} . quiz should constain 10 questions.
                
                ${validationErrors
                    ? `
                    Your previous response failed validation.

                    Fix the following validation errors:

                    ${validationErrors}

                    Generate the complete quiz again and make sure these errors are fixed.
                    `
                    : ""}
                `
            }
        ],
        temperature : 0.7,
        response_format :{
            type : "json_schema",
            json_schema :{
                name : "quizes",
                strict : true,
                schema : z.toJSONSchema(QuizSchema)
             }
    },
        model : "openai/gpt-oss-20b"
    })

    const RawResult = JSON.parse ((await response).choices[0].message.content || "")

    const result = QuizSchema.safeParse(RawResult);

    if(result.success){
        return result.data;
    }

    validationErrors = result.error.issues
        .map((issue) => {
          const path = issue.path.length
            ? issue.path.join(".")
            : "response";

          return `${path}: ${issue.message}`;
        })
        .join("\n");

    console.log(`Attempt ${attempt} failed Zod validation`);
    console.log(result.error.issues);
   }
 catch(error){
    console.error(`Attempt ${attempt} failed:`, error);
 }
}
   
 throw new Error("Failed to generate a valid quiz after multiple attempts");
}

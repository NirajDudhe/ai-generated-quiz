"use client"
import {  useState ,useEffect } from "react"
import { useParams } from "next/navigation";

export default function QuizResult(){
   const params = useParams();
     if(!params){
        return null;
     }

      useEffect(() => {
    setLoading(true)
    async function EvalQuiz() {
      try {
        const response = await fetch(``)
        if (!response.ok) {
          throw new Error("Failed to fetch quiz")
        }
        
      } catch (error) {
        console.log("error ", error)
       

      } finally {
        setLoading(false)
      }

    }

    EvalQuizQuiz();

  }, [])

}
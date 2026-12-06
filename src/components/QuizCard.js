"use client"
import React from 'react'
import { useState } from 'react'

const QuizCard = ({question , questionNumber ,onOptionSelect  ,selectedOption}) => {
     
       function handleChange(e){
        const  option = e.target.value
        onOptionSelect(question.question_id , option)
       }

  return (
         <div >

          {/* Question */}
          <div className="mb-8">
            <span className="mb-3 block text-sm font-medium text-slate-400">
             {`Question ${questionNumber}`}
            </span>

            <h2 className="text-xl font-semibold leading-relaxed text-slate-900 sm:text-2xl">
              {question.question}
            </h2>
          </div>

          {/* Options */}
          <div className="space-y-3">

            {/* Option */}
            <label className="flex w-full items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-indigo-400 hover:bg-indigo-50">
                    <input
                    type="radio"
                    name="myGroup"
                    value="0"
                    checked={selectedOption === '0'}
                    onChange={handleChange}
                    className="peer h-5 w-5 cursor-pointer  rounded-full border border-slate-300 checked:border-slate-400 transition-all"
                    />
             
            
              <span className="font-medium text-slate-700">
               {question.options[0].text}
              </span>
            </label>

            {/* Option */}
            <label className="flex w-full items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-indigo-400 hover:bg-indigo-50">
                 <input
                    type="radio"
                    name="myGroup"
                    value="1"
                    checked={selectedOption === '1'}
                    onChange={handleChange}
                    className="peer h-5 w-5 cursor-pointer  rounded-full border border-slate-300 checked:border-slate-400 transition-all"
                    />
            

              <span className="font-medium text-slate-700">
              { question.options[1].text}
              </span>
            </label>

            {/* Option */}
            <label className="flex w-full items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-indigo-400 hover:bg-indigo-50">
                 <input
                    type="radio"
                    name="myGroup"
                    value="2"
                    checked={selectedOption === '2'}
                    onChange={handleChange}
                    className="peer h-5 w-5 cursor-pointer  rounded-full border border-slate-300 checked:border-slate-400 transition-all"
                    />
            

              <span className="font-medium text-slate-700">
              { question.options[2].text}
              </span>
            </label>

            {/* Option */}
            <label className="flex w-full items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-indigo-400 hover:bg-indigo-50">
                 <input
                    type="radio"
                    name="myGroup"
                    value="3"
                    checked={selectedOption === '3'}
                    onChange={handleChange}
                    className="peer h-5 w-5 cursor-pointer  rounded-full border border-slate-300 checked:border-slate-400 transition-all"
                    />
             

              <span className="font-medium text-slate-700">
              { question.options[3].text}
              </span>
            </label>

          </div>

          
          
         

        </div>
  )
}

export default QuizCard
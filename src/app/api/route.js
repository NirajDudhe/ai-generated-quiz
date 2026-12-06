import { NextResponse } from "next/server";

export  async function GET(){
    return NextResponse.json({
        msg : "good work niraj."
    },{
        status :200
    })
}
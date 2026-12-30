// import { NextResponse } from "next/server";

// export  async function GET(){
//     return NextResponse.json({
//         msg : "good work niraj."
//     },{
//         status :200
//     })
// }
export async function GET() {

    const encoder = new TextEncoder();

    const stream = new ReadableStream({

        async start(controller) {

            function sendEvent(event, data) {

                const payload =
                    `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;

                controller.enqueue(
                    encoder.encode(payload)
                );
            }

            sendEvent("start", {
                message: "Generation started"
            });

            for (let i = 1; i <= 5; i++) {

                await new Promise(resolve =>
                    setTimeout(resolve, 1000)
                );

                sendEvent("delta", {
                    text: `Chunk ${i}`
                });
            }

            sendEvent("done", {
                message: "Generation completed"
            });

            controller.close();
        }
    });

    return new Response(stream, {
        headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache"
        }
    });
}
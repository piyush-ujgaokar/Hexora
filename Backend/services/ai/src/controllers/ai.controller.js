import { AIMessage, HumanMessage } from "@langchain/core/messages";
import { graph } from "../graph/graph.js";
import { deductCredits } from "../utils/deductCredits.js";

import { Turn, Change } from "./history.js";

const buildHistory = (history) => {
  if (!Array.isArray(history)) {
    return [];
  }

  const recents = history.slice(-6);
  return recents
    .filter(
      (recent) =>
        recent?.content &&
        (recent.role == "user" || recent.role == "assistant"),
    )
    .map((msg) => {
      if (msg.role == "user") {
       return new HumanMessage(msg.content);
      }
      return new AIMessage(msg.content);
    });
};


const sendEvent = (res, type, data) => {
  if (res.writableEnded || res.destroyed) {
    return false;
  }

  try {
    res.write(`event:${type}\n`);
    res.write(`data:${JSON.stringify(data) || {}}\n\n`);
    return true;
  } catch (error) {
    console.error(`SSE error ${error}`);
    return false;
  }
};

export const chat = async (req, res) => {
  let disconnected = false;
  let turn;
  let finalMessage = "";
  let historyIncomplete = false;
  try {
    const { projectId, message, history = [] } = req.body;
    const userId = req.headers["x-user-id"];

    if (!userId) return res.sendStatus(401);
    if (typeof projectId !== "string" || !projectId) {
      return res.status(400).json({
        message: "projectId not found",
      });
    }
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        message: "message not found",
      });
    }

    turn = await Turn.create({ projectId, owner: userId, prompt: message.trim() });
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");

    res.setHeader("Cache-Control", "no-cache, no-transform");

    res.setHeader("Connection", "keep-alive");

    res.setHeader("X-Accel-Buffering", "no");

    res.flushHeaders?.();

    res.once("close", () => {
      disconnected = true;
      console.log("AI Client Disconnected");
    });

    sendEvent(res, "start", {
      success: true,
      message: "AI Started",
    });

    const graphData = await graph({ projectId, userId, recordChange: async change => {
      try {
        await Change.create({ ...change, turn: turn._id });
      } catch (error) {
        // The file write already succeeded. Retrying the tool could duplicate it.
        historyIncomplete = true;
        console.error("Could not record checkpoint edit", error.name);
      }
    } });

    const messages = buildHistory(history);

    messages.push(new HumanMessage(message.trim()));

    const stream = await graphData.stream(
        {
            messages,
        },
        {
            streamMode:"updates",
            recursionLimit:40
        }
    )


    const creditBalance = await deductCredits({userId,amount:10})
    sendEvent(res, "credits", creditBalance)





    for await(const chunk of stream){

        if(disconnected || res.writableEnded) break

        if(chunk?.agent){
            const agentMessages=chunk.agent?.messages
            const last=agentMessages[agentMessages.length-1]

            if(!last){
                continue
            }

            if(Array.isArray(last.tool_calls) && last.tool_calls?.length){
                for (const call of last.tool_calls) {
                    sendEvent(res,"tool_start",{
                        tool:call.name,
                        args:call.args || {}
                    })
                }
                continue;
            }

            let content=""

            if(typeof last.content == "string"){
                content=last.content
            }else if(Array.isArray(last.content)){
                content=last.content    
                        .filter((item)=>item.type=="text")
                        .map((item)=>item.text).join("")
            }

            if(content){
                finalMessage+=content
                sendEvent(res,"message",{content})
            }

        }

        if(chunk.tools){
            const toolMessages=chunk.tools?.messages || []

            for(const toolMessage of toolMessages){
                let result=toolMessage.content
                try {
                    result=typeof result=="string" ? JSON.parse(result):result
                } catch (error) {
                    continue
                }

                if(result?.operation){
                    sendEvent(res,result.operation,result)
                    
                }

            }
        }
    }

    const status = historyIncomplete ? "partial" : disconnected ? "interrupted" : "complete";
    await Turn.updateOne({ _id: turn._id }, { reply: finalMessage, status });
    if(!disconnected && !res.writableEnded){
        sendEvent(res,"done",{
            success:true,
            message:finalMessage || "done"
        })
        res.end()
    }




  } catch (error) {
    if (turn) await Turn.updateOne({ _id: turn._id }, { reply: finalMessage, status: "interrupted" }).catch(error => console.error("Checkpoint status update failed", error.message));
    if(disconnected){
        return
    }
    if(res.headersSent){
        sendEvent(res,"error",{
            success:false,
            message:error?.message || "AI Request Failed."
        })
        if(!res.writableEnded){
            res.end()
        }
        return 
    }
    return res
      .status(500)
      .json({ message: `Ai Stream Error ${error}` });
  }
};

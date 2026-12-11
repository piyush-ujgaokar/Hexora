import express from "express"
import { chat } from "../src/controllers/ai.controller.js"



import { listHistory, readCheckpoint } from "../src/controllers/history.js";

const router=express.Router()


router.get("/history/:projectId", listHistory);
router.get("/history/:projectId/:id", readCheckpoint);
router.post("/chat",chat)



export default router
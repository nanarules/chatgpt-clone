// the specific chat router for handling chat related requests
import express from "express";
const chatrouter = express.Router(); // calling router from express


import { createconversationcontroller, getconversationcontroller } from "./Controller/chat.contoller.js"; // importing the chat controller


// /api/chat/conversations will be the root path for this router
chatrouter.post("/conversations", createconversationcontroller);
chatrouter.get("/conversations", getconversationcontroller); 


// if there is an admin situation:

// /api/chat/conversations/admin will be the root path for this router
// chatrouter.use("/conversations", Adminrouter); // this will handle the admin related requests for conversations

// chatrouter.get("/conversations", (req, res) => {
//   res.send("this is the conversations endpoint");
// });


export default chatrouter;
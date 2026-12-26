// our main router
import express from "express";
const mainrouter = express.Router(); // calling router from express
import chatrouter from "./chat/chat.routes.js"; // importing the chat router

// /api/chat will be the root path for this router
mainrouter.use("/chat", chatrouter);

export default mainrouter;

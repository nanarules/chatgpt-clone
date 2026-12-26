// a controller that preven overcrowding of the chat messages on chat.routes.js
import {
  createconversationservice,
  getRecentConversations,
} from "../service/chat.service.js"; // importing the chat service

export async function createconversationcontroller(req, res, next) {
  // this function will handle the creation of a new conversation(post handling)
  // it will check if the conversation already exists, if it does, it will return the existing conversation
  // if it doesn't, it will create a new conversation and return it
  // this function will be used as a middleware in chat.routes.js

  try {
    const { question } = req.body;

    const result = await createconversationservice(question); // call the service function to create a new conversation

    res.status(201).json({
      success: true,
      message: "conversation posted successfully",
      data: result,
    }); // send the response back to the client
  } catch (error) {
    next(error); // pass the error to the error handling middleware
  }
}

export async function getconversationcontroller(req, res, next) {
  try {
    // 1. Fetch your conversations from the service/database
    const rows = await getRecentConversations(20); // or your retrieval function

    // 2. Return the rows as a JSON response
    res.status(200).json({
      status: true,
      data: rows,
    });
  } catch (error) {
    next(error); // pass the error to the error handling middleware
  }
}

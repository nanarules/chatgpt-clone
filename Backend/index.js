// import dotenv from "dotenv";
// dotenv.config(); // load environment variables from .env file
// import 'dotenv/config'

import mainrouter from "./src/api/main.routes.js";
import cors from "cors";
import { errorHandler } from "./src/Middleware/errorhandler.js";

import dbconfig from "./db/db.config.js";
import express from "express";
const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "https://nfissehagptclone.netlify.app",
];
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
// why did the server respond undefined when we sent the data from postman? because we didn't use the express.json() middleware to parse the incoming request body as JSON. We need to add this middleware to our express app to handle JSON data.
app.use(express.json()); // this will parse the incoming request body as JSON

app.use("/api", mainrouter); //everything that comes after /api will be handled by mainrouter

app.use(errorHandler); // this will handle any errors that occur in the application

async function createConnection() {
  // database tested and staeted here, returning values as a promise
  try {
    const connection = await dbconfig.getConnection();
    connection.release();
    // now, we write it manually so it releases so it wont crowd the connection pool
    console.log("Database connection established");
  } catch (error) {
    console.error(`Error connecting to the database: ${error.message}`);
  }
  app.listen(3777, (err) => {
    if (err) {
      throw err;
    }
    console.log("Server is running on: http://localhost:3777");
  });
}

createConnection();

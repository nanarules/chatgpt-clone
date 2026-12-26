// A middleware to handle errors in the application. It takes an error object, the request, response, and next function as parameters. It logs the error stack to the console and sends a JSON response with the error message and a 500 status code.
// import {statuscodes} from "http-status-codes";

export const errorHandler = (err, req, res, next) => {
  return res.status(err.status || 500).json({
    status: false,
    message: err.message || `something went wrong, please try again later`,
  });
};

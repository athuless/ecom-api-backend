// 1. Import Express
import dotenv from "dotenv";
dotenv.config(); //keep this always above so all files can access it

import express from "express";
import swagger from "swagger-ui-express";
import { createRequire } from "module";
import cors from "cors";

import productRouter from "./src/features/product/product.routes.js";
import userRouter from "./src/features/user/user.routes.js";
import jwtAuth from "./src/middlewares/jwt.middleware.js";
import cartRouter from "./src/features/cartItems/cartItems.routes.js";
import loggerMiddleware from "./src/middlewares/logger.middleware.js";
import { log } from "./src/middlewares/logger.middleware.js";
import { ApplicationError } from "./src/error-handler/ApplicationError.js";
import { connectToMongoDB } from "./src/config/mongodb.js";
import orderRouter from "./src/features/order/order.routes.js";
import { connectUsingMongoose } from "./src/config/mongooseConfig.js";
import mongoose from "mongoose";
import likeRouter from "./src/features/like/like.routes.js";

// Load swagger.json safely
const require = createRequire(import.meta.url);
const apiDocs = require("./swagger.json");

// 2. Create Server
const server = express();

//load all evnironment vairables in applications

//CORS Policy configuration

var corsOptions = {
  origin: "http://localhost:5500",
};

server.use(cors(corsOptions));

//OR

// server.use((req, res, next) => {
//  res.header("Access-Control-Allow-Origin", "http://localhost:5500"); //if you want to give access to all clients use "*"
//  res.header("Access-Control-Allow-Headers", "*"); //if you want access all header use"*"
//  res.header("Access-Control-Allow-Methods", "*");
//return ok for preflight request
//  if (req.method == "OPTIONS") {
//    return res.sendStatus(200);
//}
//next();
//});

server.use(express.json());

// Swagger docs
server.use("/api-docs", swagger.serve, swagger.setup(apiDocs));

server.use(loggerMiddleware);

// Routes
server.use("/api/products", jwtAuth, productRouter);
server.use("/api/cartItems", loggerMiddleware, jwtAuth, cartRouter);
server.use("/api/users", userRouter);
server.use("/api/orders", jwtAuth, orderRouter);
server.use("/api/likes",jwtAuth,likeRouter)

// Default route
server.get("/", (req, res) => {
  res.send("Welcome to Ecommerce APIs");
});

//error handler middleware

server.use(async (err, req, res, next) => {
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).send(err.message);
  }

  if (err instanceof ApplicationError) {
    res.status(err.code).send(err.message);
  }

  console.log(err);
  res.status(500).send("Something went wrong please try again later");
});

//middleware to handle 404 request

server.use((req, res) => {
  //when there is no paht matching it will execute
  res
    .status(404)
    .send(
      "API not found:please check our documentaion for more info localhost:3200/api-docs",
    ); //keep it end if no api hit request it will fall here and send request
});

// Start server
server.listen(3200, () => {
  console.log("Server is running at http://localhost:3200");
  connectUsingMongoose();
});

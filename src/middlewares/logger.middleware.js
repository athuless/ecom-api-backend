import fs from "fs";

import winston from "winston";


const fsPromise = fs.promises;

 export  async function log(logData) {
  try {
    logData = ` \n ${new Date().toString()} - ${logData} `;
    await fsPromise.appendFile("log.txt", logData);
  } catch (err) {
    console.log(err);
  }
}

//ONE METHOD USING WINSTON PACKAGE OTHER IS NORMAL ONE

//Install using winston package
const logger = winston.createLogger({
  level:"info",
  format: winston.format.json(),
  defaultMeta:{service:"request-loggin"},
  transports:[
    new winston.transports.File({filename:"logs.txt"})
  ]
})


const loggerMiddleware = async (req, res, next) => {
  //`.log request body
  if(!req.url.includes("signin")){   //if this is sign in it wont add data here cause we dont want username and passowrd       
    
   //OR
     const logData = `${req.url} - ${JSON.stringify(req.body)} `;
     logger.info(logData);
  // await log(logData);
   }
  next();
};

export default loggerMiddleware;

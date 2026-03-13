import { ApplicationError } from "../../error-handler/ApplicationError.js";
import UserModel from "./user.model.js";
import jwt from "jsonwebtoken";
import UserRepository from "./user.repository.js";
import bcrypt from "bcrypt";

export default class UserController {
  constructor() {
    this.userRepository = new UserRepository();
  }

  async signUp(req, res,next) {
    const { name, email, password, type } = req.body;

    //Hashing password  this is asych function
try {
  const hashedPassword = await bcrypt.hash(password, 12);

    const user = new UserModel(name, email, hashedPassword, type);

    await this.userRepository.signUp(user);

    res.status(201).send(user);
} catch (err) {
  next(err);
  
}
    
  }

  async signIn(req, res, next) {
    try {
      //1.find user by email
      const user = await this.userRepository.findByEmail(req.body.email);
      if (!user) {
        return res.status(400).send("Incorrect Credentials");
      } else {
        //2. checking if plain password and hased password matches  //check documentation if you have doubt
        const result = await bcrypt.compare(req.body.password, user.password);

        if (result) {
          //3.creating token
          const token = jwt.sign(
            {
              userID: user._id,
              email: user.email,
            },
            process.env.JWT_SECRET,
            {
              expiresIn: "1h",
            },
          );

          // 4. Send token.
          return res.status(200).send(token);
        } else {
          return res.status(400).send("Incorrect Credentials");
        }
      }
    } catch (err) {
      
      console.log(err); //try adding logger function here to
      return res.status(200).send("something went wrong");
    }
  }

  async resetPassword(req, res, next) {
    const { newPassword } = req.body;
    const userID = req.userID;
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    try {
      await this.userRepository.resetPassword(userID,hashedPassword);
      res.status(200).send("passowrd reset done")
    } catch (err) {
      console.log(err); //try adding logger function here to
      return res.status(200).send("something went wrong");
    }
  }
}

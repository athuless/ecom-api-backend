import { ApplicationError } from "../../error-handler/ApplicationError.js";
import { getDB } from "../../config/mongodb.js";

class UserRepository {
  constructor(){ //we are moving ths to constrcutor so we dont have get getcollection all time
        this.collection = "users"
    }
  async signUp(newUser) {
    //we need to use async await cuase its returingn us a apromise
    try {
      //1. get the database
      const db = getDB();

      //2.get the collection

      const collection = db.collection(this.collection);

      //3.inseet the document.
      await collection.insertOne(newUser);
      return newUser;
    } catch (err) {
      console.log(err);
      throw new ApplicationError("Something went wrong", 500);
    }
  }

  async findByEmail(email) {
    //we need to use async await cuase its returingn us a apromise
    try {
      //1. get the database
      const db = getDB();

      //2.get the collection

      const collection = db.collection("users");

      //3.Find the document.
      return await collection.findOne({ email });
    } catch (err) {
      console.log(err);
      throw new ApplicationError("Something went wrong", 500);
    }
  }
}

export default UserRepository;

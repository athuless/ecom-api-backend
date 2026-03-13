import { ApplicationError } from "../../error-handler/ApplicationError.js";
import { getDB } from "../../config/mongodb.js";
import { ObjectId } from "mongodb";

export default class CartItemsRepository {
  constructor() {
    this.collection = "cartItems";
  }

  async add(productID, userID, quantity) {
    try {
      const db = getDB();
      const collection = db.collection(this.collection);
      const id = await this.getNextCounter(db); //to get sequential counter only use if needed
      //1.find the documnet

      //either insert or update
      await collection.updateOne(
        {
          productID: new ObjectId(productID),
          userID: new ObjectId(userID),
        }, //“If a cart item for this product and user exist If it doesn’t exist, create it.”                     //
        { $setOnInsert: { _id: id } //for sequential counter use only if needed
        , $inc: { quantity: quantity } }, //in crease the quantity build in function
        { upsert: true },
      );
    } catch (err) {
      console.log(err);
      throw new ApplicationError("Something wrnt wrong ", 500);
    }
  }

  async get(userId) {
    try {
      const db = getDB();
      const collection = db.collection(this.collection);
      return await collection.find({ userID: new ObjectId(userId) }).toArray();
    } catch (err) {
      console.log(err);
      throw new ApplicationError("Something wrnt wrong ", 500);
    }
  }

  async delete(userID, cartItemID) {
    try {
      const db = getDB();
      const collection = db.collection(this.collection);

      const result = await collection.deleteOne({
        _id: new ObjectId(cartItemID),
        userID: new ObjectId(userID),
      });

      return result.deletedCount > 0;
    } catch (err) {
      console.log(err);
      throw new ApplicationError("Something went wrong", 500);
    }
  }

  async getNextCounter(db) {
    const resultDocument = await db
      .collection("counters")
      .findOneAndUpdate(
        { _id: "cartItemId" },
        { $inc: { value: 1 } },
        {  returnDocument: "after" },
      );
    console.log(resultDocument);
    return resultDocument.value.value; //we need to give 2 value one is mongodb value and other is atricbuete
  }
}

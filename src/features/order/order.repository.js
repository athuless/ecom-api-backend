import { ObjectId } from "mongodb";
import { getClient, getDB } from "../../config/mongodb.js";
import OrderModel from "./order.model.js";

export default class OrderRepository {
  constructor() {
    this.collection = "orders";
  }

  async placeOrder(userId) {
    try {
      const client = getClient();
      const session = client.startSession();
      const db = getDB();
      session.startTransaction();
      //1.Get cartitems and calculate total amount
      const items = await this.getTotalAmount(userId, session);
      const finaltotalAmount = items.reduce(
        (acc, item) => acc + item.totalAmount,
        0,
      );
      console.log(finaltotalAmount);
      //2.create order record
      const newOrder = new OrderModel(
        new ObjectId(userId),
        finaltotalAmount,
        new Date(),
      );
      await db.collection(this.collection).insertOne(newOrder,{session});

      //3.reduce the stock
      for (let item of items) {
        await db
          .collection("products")
          .updateOne(
            { _id: item.productID },
            { $inc: { stock: -item.quantity } },{session},
          );
      }
      throw new Error("something wrong with the placeOrder");
      //4.clear the cart items
      await db.collection("cartItems").deleteMany({
        userId: new ObjectId(userId),
      },{session});
      return;
    } catch (err) {
      console.log(err);
    }
  }

  async getTotalAmount(userId,session) {
    const db = getDB();

    const items = await db
      .collection("cartItems")
      .aggregate(
        [
          //1.Get cartitems for user
          {
            $match: { userID: new ObjectId(userId) },
          },
          //2.get the products from products collection
          {
            $lookup: {
              from: "products",
              localField: "productID",
              foreignField: "_id",
              as: "productInfo",
            },
          },
          //3. Unwind the prodcutinfo
          {
            $unwind: "$productInfo",
          },

          //4.calculate totalamount for each cartitems
          {
            $addFields: {
              totalAmount: {
                //we are not using cartitem.quantity here cause we are running it inside cartitem db
                $multiply: ["$productInfo.price", "$quantity"],
              },
            },
          },
        ],
        { session },
      )
      .toArray();
    return items;
  }
}

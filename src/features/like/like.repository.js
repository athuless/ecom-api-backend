import mongoose from "mongoose";
import { likeSchema } from "./like.schema.js";
import { ApplicationError } from "../../error-handler/ApplicationError.js";
import { ObjectId } from "mongodb";

const likeMOdel = mongoose.model("Like", likeSchema);

export class LikeRepository {
  async getLikes(type, id) {
    return await likeMOdel.find({
      likeable: new ObjectId(id),
      types: type,
    }).populate("user").populate({path:"likeable",model:type});
  }

  async likeProduct(userId, productId) {
    try {
      const newLike = new likeMOdel({
        user: new ObjectId(userId),
        likeable: new ObjectId(productId),
        types: "Product",
      });
      await newLike.save();
    } catch (err) {
      console.log(err);
      throw new ApplicationError("Something went wrong");
    }
  }

  async likeCategory(userId, categoryId) {
    try {
      const newLike = new likeMOdel({
        user: new ObjectId(userId),
        likeable: new ObjectId(categoryId),
        types: "Category",
      });
      await newLike.save();
    } catch (err) {
      console.log(err);
      throw new ApplicationError("Something went wrong");
    }
  }
}

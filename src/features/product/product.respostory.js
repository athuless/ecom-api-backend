import { ObjectId } from "mongodb";
import { getDB } from "../../config/mongodb.js";
import { ApplicationError } from "../../error-handler/ApplicationError.js";
import mongoose from "mongoose";
import { productSchema } from "./prodcut.schema.js";
import { reviewSchema } from "./review.schema.js";
import { categorySchema } from "./category.schema.js";

const ProductModel = mongoose.model("Product", productSchema);
const ReviewModel = mongoose.model("Review", reviewSchema);
const CategoryModel = mongoose.model("Categories", categorySchema);

class ProductRepository {
  constructor() {
    //we are moving ths to constrcutor so we dont have get getcollection all time
    this.collection = "products";
  }
  async add(productData) {
    try {
      //1.add the product
      
      productData.categories = productData.category.split(",");
      console.log(productData);
      const newProduct = new ProductModel(productData);
      const savedProduct = await newProduct.save();

      //2.update the categories

      await CategoryModel.updateMany(
        { _id: { $in: productData.categories } },
        {
          $push: { products: new ObjectId(savedProduct._id) },
        },
      );
    } catch (err) {
      console.log(err);
      throw new ApplicationError("Something went wrong", 500);
    }
  }

  async getAll() {
    try {
      const db = getDB();
      const collection = db.collection(this.collection);
      return collection.find();
    } catch (err) {
      console.log(err);
      throw new ApplicationError("Something went wrong", 500);
    }
  }

  async get(id) {
    try {
      const db = getDB();
      const collection = db.collection(this.collection);
      return collection.find({ _id: ObjectId(id) }); //the id we need to change it to string so we use objectID
    } catch (err) {
      console.log(err);
      throw new ApplicationError("Something went wrong", 500);
    }
  }

  async filter(minPrice, maxPrice, category) {
    try {
      const db = getDB();
      const collection = db.collection(this.collection);
      let filterExpression = {};
      if (minPrice) {
        //$gte means greater than or equal to checking provided price is greater than or equal to
        filterExpression.price = { $gte: parseFloat(minPrice) };
      }
      if (maxPrice) {
        //means the filterexpression price will be greater than or equal to maxprice
        filterExpression.price = {
          ...filterExpression.price,
          $lte: parseFloat(maxPrice),
        };
      } // so the that we can get other price or else it will overide form the above if statement
      if (category) {
        filterExpression = { $or: [{ category: category }, filterExpression] };
        //filterExpression.category = category;
      }

      return collection
        .find(filterExpression)
        .project({ name: 1, price: 1, _id: 0, ratings: { $slice: 1 } })
        .toArray();
    } catch (err) {
      //to only show project data we need we give id 0 to remove it and we use to show onlu the items we need like only to show one item we use slice 1
      console.log(err);
      throw new ApplicationError("Something went wrong", 500);
    }
  }
  //   async rate(userID, productID, rating) {
  //     try {
  //       const db = getDB();
  //       const collection = db.collection(this.collection);
  //       //1Find the product
  //       const product = await collection.findOne({
  //         _id: new ObjectId(productID),
  //       });
  //       //2 Find the rating
  //       const userRating = product?.ratings?.find((r) => r.userID == userID);

  //       if (userRating) {
  //         //3.update the rating
  //         await collection.updateOne({
  //           _id: new ObjectId(productID), //find prodcut and then find ratings.userid in it with partuculer userid
  //           "ratings.userID": new ObjectId(userID),

  //         },{
  //           $set:{
  //             "ratings.$.rating":rating
  //           }
  //         }

  //       );
  //       } else {
  //         await collection.updateOne(
  //           {
  //             _id: new ObjectId(productID), //mongod db store id in string so inroder to convert it to object we use objectid in built cmd and we push it if it matches
  //           },
  //           {
  //             $push: { ratings: { userID: new ObjectId(userID), rating } },
  //           },
  //         );
  //       }
  //     } catch (err) {
  //       console.log(err);
  //       throw new ApplicationError("Something went wrong", 500);
  //     }
  //   }

  //another and safer method

  async rate(userID, productID, rating) {
    try {
      //1.check if any product exist
      const productTOUpdate = await ProductModel.findById(productID);
      if (!productTOUpdate) {
        throw new Error("Product not found");
      }
      //2.get the existing review
      const userReview = await ReviewModel.findOne({
        product: new ObjectId(productID),
        user: new ObjectId(userID),
      });
      if (userReview) {
        userReview.rating = rating;
        await userReview.save();
      } else {
        //else create new review
        const newReview = new ReviewModel({
          product: new ObjectId(productID),
          user: new ObjectId(userID),
          rating: rating,
        });
        newReview.save();
      }
    } catch (err) {
      console.log(err);
      throw new ApplicationError("Something went wrong", 500);
    }
  }

  async averageProductPricePerCategory() {
    try {
      const db = getDB();
      return await db
        .collection(this.collection)
        .aggregate([
          {
            //stage 1 :get average Price per category
            $group: {
              _id: "$category",
              averagePrice: { $avg: "$price" }, //gets the average Price
            },
          },
        ])
        .toArray();
    } catch (err) {
      console.log(err);
      throw new ApplicationError("Something went wrong with database", 500);
    }
  }
}

export default ProductRepository;

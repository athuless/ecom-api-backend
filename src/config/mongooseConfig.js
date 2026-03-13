import mongoose from "mongoose";
import dotenv from "dotenv";
import { categorySchema } from "../features/product/category.schema.js";

dotenv.config();

const url = process.env.DB_URL;

export const connectUsingMongoose = async () => {
  try {
    await mongoose.connect(url);
    console.log("MongoDB using mongoose is connected");
    addCategories();
  } catch (err) {
    console.log(err);
  }
};

//we are using this to get categories when the page is started
async function addCategories() {
  const CategoryModel = mongoose.model("Category", categorySchema);
  const categories = await CategoryModel.find(); //checking for categories
  if (!categories || categories.length == 0) { 
    await CategoryModel.insertMany([  //if categories is not found we are adding new
      { name: "Books" },
      { name: "Clothing" },
      { name: "Electronics" },
    ]);
  }
  console.log("Categories are added")
}

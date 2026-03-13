import mongoose from "mongoose";

export const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  category: String,
  description: String,
  inStock: Number,
  reviews:[  //one to many review
    {
      type:mongoose.Schema.Types.ObjectId,
      ref:"Review"
    }
  ],
  categories:[
    {
      type:mongoose.Schema.Types.ObjectId,
      ref:"Category"
    }
  ]
});

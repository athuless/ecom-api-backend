import ProductModel from "./product.model.js";
import ProductRepository from "./product.respostory.js";
import { ApplicationError } from "../../error-handler/ApplicationError.js";

export default class ProductController {
  constructor() {
    this.productRepository = new ProductRepository();
  }

  async getAllProducts(req, res) {
    try {
      const products = this.productRepository.getAll();
      res.status(200).send(products);
    } catch (err) {
      console.log(err);
      throw new ApplicationError("Something went wrong", 500);
    }
  }

  async addProduct(req, res) {
    try {
      const { name, price, sizes,categories ,description} = req.body;
      const newProduct = new ProductModel(
        name, // name
        description, // desc
        parseFloat(price), // price
        req?.file?.filename, // imageUrl
        categories, // category
        sizes?.split(","), // sizes
        null,
        
       
        
      );
      const createdProduct = await this.productRepository.add(newProduct);
      res.status(201).send(createdProduct);
    } catch (err) {
      console.log(err);
      
    }
  }

   rateProduct(req, res, next) {
  try {
    const userID = req.userID;          // coming from auth middleware
    const productID = req.body.productID;
    const rating = req.body .rating;

    this.productRepository.rate(userID, productID, rating);

    return res.status(200).send("Rating has been added");
  } catch (err) {
    console.error(err);
    next(err);
  }
}


  getOneProduct(req, res) {
    try {
      const id = req.params.id;
      const product = this.productRepository.get(id);
      if (!product) {
        res.status(404).send("product not found");
      } else {
        res.status(200).send(product);
      }
    } catch (err) {
      console.log(err);
      throw new ApplicationError("Something went wrong", 500);
    }
  }

  async filterProducts(req, res) {
    try {
      const minPrice = req.query.minPrice;
      const maxPrice = req.query.maxPrice;
      const category = req.query.category;
      const result = await this.productRepository.filter(
        minPrice,
        maxPrice,
        category,
      );
      res.status(200).send(result);
    } catch (err) {
      console.log(err);
      throw new ApplicationError("Something went wrong", 500);
    }
  }

  async averagePrice(req,res,next){
    try {
      const result = await this.productRepository.averageProductPricePerCategory();
      res.status(200).send(result);
    } catch (err ) {
       console.log(err);
      throw new ApplicationError("Something went wrong", 500);
    }

  }
}

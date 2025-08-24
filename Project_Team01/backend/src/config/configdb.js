// config/configdb.js
import mongoose from "mongoose";

let connectDB = async () => {
  try {
    let mongoURI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/DB_Futu";
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("MongoDB connection established successfully.");
  } catch (error) {
    console.log("Unable to connect to MongoDB:", error);
  }
};

export default connectDB;

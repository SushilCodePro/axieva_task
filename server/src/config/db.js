import mongoose from "mongoose";

// only allow fields from schema in queries
mongoose.set("strictQuery", true);

export const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 5000,
    autoIndex: process.env.NODE_ENV !== "production",
  });
  console.log(`MongoDB connected -> ${mongoose.connection.name}`);
};

export const disconnectDB = () => mongoose.disconnect();

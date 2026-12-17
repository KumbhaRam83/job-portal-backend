
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI) {
      throw new Error("MONGO_URI is missing from the .env file");
    }

    console.log("Connecting to MongoDB Atlas...");

    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 15000,
    });

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("\nMongoDB connection failed!");
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);

    if (error.reason?.servers) {
    for (const [address, server] of error.reason.servers) {
        console.log("Server:", address);
        console.log("Error:", server.error?.message);
        console.log("Cause:", server.error?.cause?.message);
    }
}

    if (error.name === "MongoServerSelectionError") {
      console.error(
        "Check your Atlas cluster status, public IP access list, " +
        "network connection, and MongoDB URI."
      );
    }

    if (
      error.message?.toLowerCase().includes("authentication") ||
      error.message?.includes("bad auth")
    ) {
      console.error(
        "Authentication failed. Check your Atlas database username and password."
      );
    }

    process.exit(1);
  }
};

export default connectDB;

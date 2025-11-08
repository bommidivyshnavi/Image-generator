const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Replace <username>, <password>, <dbname> with your Atlas details
    await mongoose.connect(
      "mongodb+srv://mongodb:mongodb@cluster0.8ufh7.mongodb.net/AI",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );
    console.log("MongoDB Atlas connected");
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

module.exports = connectDB;

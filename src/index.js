import { app } from "./app.js";
import { connectDB } from "./database/index.js";

const server = async () => {
  try {
    await connectDB();
    app.listen(process.env.PORT, () => {
      console.log(`Server is running at PORT - ${process.env.PORT}`);
    });
  } catch (error) {
    console.log("Database Connection Failed, Error: ", error);
    process.exit(1); // Exit on DB failure
  }
};

server();

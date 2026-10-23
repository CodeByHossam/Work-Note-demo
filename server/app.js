const express = require("express");
const app = express();
const { port, isProduction, corsOrigins } = require("./config/env");
const cors = require("cors");
const corsOptions = require("./config/corsOptions");
const connectDB = require("./config/db");
//middlewares imports
const errorHandler = require("./middlewares/errorHandler");
const notFoundHandler = require("./middlewares/notFoundHandler");
const path = require("path");
//routes
const userRoutes = require("./routers/userRoutes");
const noteRoutes = require("./routers/noteRoutes");
const authRoutes = require("./routers/authRoutes");

//middlewares use

// Global middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors(corsOptions));
app.use(express.static(path.join(__dirname, "public")));

// route use
app.use("/api/user", userRoutes);
app.use("/api/note", noteRoutes);
app.use("/api/auth", authRoutes);

// health check for Render
app.get("/api/health", (req, res) => {
  res.status(200).json({
    isSuccess: true,
    status: "ok",
    environment: isProduction ? "production" : "development",
  });
});

// test route
app.get("/api/test", (req, res) => {
  const error = new Error("This is a test error");
  error.statusCode = 400;
  throw error;
});

// Error handling
// 1- not found handler after all routes (must be after all routes but before error handler)
app.use(notFoundHandler);

//2- error handler (must be last)
app.use(errorHandler);

// connect to DB and server if DB connection success
const startServer = async () => {
  await connectDB();

  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
    console.log(
      `Allowed CORS origins: ${corsOrigins.length ? corsOrigins.join(", ") : "none"}`,
    );

    if (isProduction && corsOrigins.length === 0) {
      console.warn(
        "CLIENT_URLS is empty. Browser requests will be blocked by CORS. " +
          "Add your deployed frontend URL in the Render environment.",
      );
    }
  });
};

//start the server
startServer();

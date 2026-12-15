
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const { rateLimit } = require("express-rate-limit");

const userRoutes = require("./Routes/userRoute");
const { notFound, errorHandler } = require("./Middleware/errorhandler");

const app = express();

const PORT = process.env.PORT || 3000;

// Built-in and security middleware
app.use(helmet());
app.use(cors({
    origin: process.env.CORS_ORIGIN
}));
app.use(morgan("dev"));
app.use(express.json());

// Rate limiter
const limiter = rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS),
    limit: Number(process.env.RATE_LIMIT_MAX),
    message: {
        success: false,
        error: {
            message: "Too many requests. Please try again later."
        }
    }
});

app.use(limiter);

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "User CRUD API is running"
    });
});

// User routes
app.use("/api/users", userRoutes);

// Error handling middleware (keep these last)
app.use(notFound);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

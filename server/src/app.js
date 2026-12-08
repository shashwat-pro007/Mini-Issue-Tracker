const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const authRoutes = require("./routes/authRoutes");
const issueRoutes = require("./routes/issueRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

// Behind a proxy (deployment) so secure cookies are handled correctly.
app.set("trust proxy", 1);

app.use(express.json({ limit: "16kb" }));
app.use(cookieParser());

// Fixed origin + credentials: required for the HTTP-only cookie to be sent.
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, data: { status: "ok" } });
});

app.use("/api/auth", authRoutes);
app.use("/api/issues", issueRoutes);

// Unknown route -> 404, then the single error handler for everything else.
app.use(notFound);
app.use(errorHandler);

module.exports = app;

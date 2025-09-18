const express = require("express");
require("dotenv").config();   // ✅ Load environment variables

const db = require("./db");
const transactionsRouter = require("./routes/transactions");
const authRouter = require("./routes/auth");

const app = express();
app.use(express.json());

// Routes
app.use("/api/auth", authRouter);
app.use("/api/transactions", transactionsRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

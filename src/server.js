import "dotenv/config";
import cors from "cors";
import express from "express";
import { ZodError } from "zod";
import { connectDb } from "./config/db.js";
import { AuthRoutes } from "./auth/routes.js";

export const app = express();
app.use(express.json());
app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);
app.use("/api/auth", AuthRoutes);

app.use((error, req, res, next) => {
    if (error instanceof ZodError) {
        return res.status(400).json({
            message: "Invalid request body",
            errors: error.issues.map(({ path, message }) => ({
                field: path.join("."),
                message,
            })),
        });
    }
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
});

export const startServer = async () => {
  await connectDb();

  const port = process.env.PORT;
  return app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};
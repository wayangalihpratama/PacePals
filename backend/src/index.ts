import express, { Request, Response } from "express";

const app = express();
const port = process.env.PORT || 3001;

app.use(express.json());

// API Root Info
app.get("/", (req: Request, res: Response) => {
  res.json({
    message: "Welcome to PacePals API Gateway",
    version: "1.0.0",
  });
});

// Health check endpoint
app.get("/api/v1/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    service: "pacepals-backend",
    timestamp: new Date().toISOString(),
  });
});

app.listen(port, () => {
  console.log(`Server is running internally on port ${port}`);
});

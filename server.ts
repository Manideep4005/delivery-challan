import "dotenv/config";
import app from "./server/app";

const PORT = Number(process.env.PORT) || 5000;

// Local development only.
// Vercel imports the Express app directly.
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Delivery Challan API running on port ${PORT}`);
  });
}

export default app;

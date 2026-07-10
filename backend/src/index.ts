import { createApp } from "./app";
import { config } from "./config";

// Bootstrap: create the app and start listening.
// Kept separate from app.ts so unit tests can import the app without side-effects.
const app = createApp();

app.listen(config.port, () => {
  console.log(`PacePals API running on port ${config.port}`);
});

// Centralised env config — single source of truth for all settings
export const config = {
  port: process.env.PORT || 3001,
  jwtSecret: process.env.JWT_SECRET || "pacepals_dev_secret",
  nodeEnv: process.env.NODE_ENV || "development",
};


const express = require("express");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors({
  origin: process.env.DASHBOARD_ORIGIN
}));

const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY;

if (!ADMIN_KEY) {
  throw new Error("ADMIN_KEY is required");
}

let config = {
  enabled: true,
  maintenance: false,
  version: "1.0.0",
  message: "CART3R is online",
  updatedAt: new Date().toISOString()
};

function authenticate(req, res, next) {
  const key = req.headers["x-admin-key"];

  if (
    typeof key !== "string" ||
    key.length !== ADMIN_KEY.length ||
    !require("crypto").timingSafeEqual(
      Buffer.from(key),
      Buffer.from(ADMIN_KEY)
    )
  ) {
    return res.status(401).json({
      error: "Unauthorized"
    });
  }

  next();
}

app.get("/api/status", (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json(config);
});

app.post("/api/admin/config", authenticate, (req, res) => {
  const { enabled, maintenance, version, message } = req.body;

  if (
    typeof enabled !== "boolean" ||
    typeof maintenance !== "boolean" ||
    typeof version !== "string" ||
    typeof message !== "string" ||
    version.length > 30 ||
    message.length > 200
  ) {
    return res.status(400).json({
      error: "Invalid configuration"
    });
  }

  config = {
    enabled,
    maintenance,
    version,
    message,
    updatedAt: new Date().toISOString()
  };

  res.json({ success: true, config });
});

app.listen(PORT, () => {
  console.log("CART3R server online:", PORT);
});

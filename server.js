import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { randomUUID } from "crypto";
import { readFile, writeFile } from "fs/promises";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_PATH = join(__dirname, "data", "users.json");
let mongoConnected = false;

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || "SuperSecureAuthSecret123";
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/waterUsageDB";
const ADMIN_USER = process.env.ADMIN_USER || "dithis pg";

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

mongoose.connect(MONGO_URI)
  .then(() => {
    mongoConnected = true;
    console.log("Connected to MongoDB");
  })
  .catch((error) => {
    mongoConnected = false;
    console.error("MongoDB connection error:", error);
    console.warn("Falling back to JSON file storage. Install MongoDB to use database mode.");
  });

const usageSchema = new mongoose.Schema({
  id: { type: String, required: true },
  liters: { type: Number, required: true },
  date: { type: String, required: true },
  type: { type: String, required: true },
});

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, required: true, enum: ["user", "admin"], default: "user" },
  usages: [usageSchema],
});

const User = mongoose.model("User", userSchema);

async function readStore() {
  try {
    const file = await readFile(DATA_PATH, "utf8");
    return JSON.parse(file);
  } catch (error) {
    return { users: [] };
  }
}

async function writeStore(data) {
  await writeFile(DATA_PATH, JSON.stringify(data, null, 2), "utf8");
}

async function findUserByUsername(username) {
  if (mongoConnected) {
    return User.findOne({ username });
  }
  const store = await readStore();
  return store.users.find((user) => user.username === username) || null;
}

async function findUserById(id) {
  if (mongoConnected) {
    return User.findOne({ id });
  }
  const store = await readStore();
  return store.users.find((user) => user.id === id) || null;
}

async function saveUserData(user) {
  if (mongoConnected) {
    return user.save();
  }

  const store = await readStore();
  const index = store.users.findIndex((entry) => entry.id === user.id);
  if (index >= 0) {
    store.users[index] = user;
  } else {
    store.users.push(user);
  }
  await writeStore(store);
  return user;
}

function createToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: "1h" }
  );
}

function authorize(req, res, next) {
  const authorization = req.headers.authorization;
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization required" });
  }

  const token = authorization.replace("Bearer ", "");
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

function authorizeRole(requiredRole) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== requiredRole) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
}

app.post("/api/auth/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required." });
    }

    const existingUser = await findUserByUsername(username);
    if (existingUser) {
      return res.status(409).json({ message: "Username already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const role = username === ADMIN_USER ? "admin" : "user";
    const newUser = {
      id: `user-${randomUUID()}`,
      username,
      password: hashedPassword,
      role,
      usages: []
    };

    if (mongoConnected) {
      const userDocument = new User(newUser);
      await userDocument.save();
      const token = createToken(userDocument);
      return res.status(201).json({ token, user: { username: userDocument.username, role: userDocument.role } });
    }

    const store = await readStore();
    store.users.push(newUser);
    await writeStore(store);
    const token = createToken(newUser);
    return res.status(201).json({ token, user: { username: newUser.username, role: newUser.role } });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required." });
    }

    const user = await findUserByUsername(username);
    if (!user) {
      return res.status(401).json({ message: "Invalid username or password." });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid username or password." });
    }

    const token = createToken(user);
    return res.json({ token, user: { username: user.username, role: user.role || "user" } });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/api/auth/me", authorize, async (req, res) => {
  return res.json({ user: { id: req.user.id, username: req.user.username, role: req.user.role } });
});

app.get("/api/water", authorize, async (req, res) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.json({ usages: user.usages || [] });
  } catch (error) {
    console.error("Get water error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});


// Get all users (admin)
app.get("/api/admin/users", authorize, authorizeRole("admin"), async (req, res) => {
  try {
    if (mongoConnected) {
      const users = await User.find({}, "id username role usages");
      return res.json({ users });
    }
    const store = await readStore();
    const users = store.users.map((user) => ({ id: user.id, username: user.username, role: user.role || "user", usages: user.usages || [] }));
    return res.json({ users });
  } catch (error) {
    console.error("Admin users error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// Update usages for a user (admin)
app.put("/api/admin/users/:id/usages", authorize, authorizeRole("admin"), async (req, res) => {
  try {
    const { id } = req.params;
    const { usages } = req.body;
    if (!Array.isArray(usages)) {
      return res.status(400).json({ message: "Usages must be an array." });
    }
    if (mongoConnected) {
      const user = await User.findOne({ id });
      if (!user) return res.status(404).json({ message: "User not found." });
      user.usages = usages;
      await user.save();
      return res.json({ message: "Usages updated." });
    }
    const store = await readStore();
    const user = store.users.find((u) => u.id === id);
    if (!user) return res.status(404).json({ message: "User not found." });
    user.usages = usages;
    await writeStore(store);
    return res.json({ message: "Usages updated." });
  } catch (error) {
    console.error("Admin update usages error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/api/water", authorize, async (req, res) => {
  try {
    const { liters, date, type } = req.body;
    if (!liters || !date || !type) {
      return res.status(400).json({ message: "Liters, date and type are required." });
    }

    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const newUsage = {
      id: `usage-${randomUUID()}`,
      liters,
      date,
      type
    };

    user.usages.push(newUsage);
    await saveUserData(user);
    return res.status(201).json({ usage: newUsage });
  } catch (error) {
    console.error("Post water error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/api/profile", authorize, async (req, res) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.json({ user: { username: user.username, role: user.role || "user", usageCount: user.usages.length } });
  } catch (error) {
    console.error("Get profile error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

app.listen(PORT, () => {
  console.log(`Backend started on http://localhost:${PORT}`);
});

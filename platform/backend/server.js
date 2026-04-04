import express from "express";
import jwt from "jsonwebtoken";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET_KEY = "your_secret_key"; // demo-safe

app.use(cors());
app.use(express.json());

// Mock user data
const users = [
  { id: 1, name: "Anushka", email: "anushka@example.com", role: "Employee" },
  { id: 2, name: "John Doe", email: "john@example.com", role: "Manager" },
  { id: 3, name: "Abhay Chikte", email: "abhay@example.com", role: "Employee" },
  { id: 4, name: "Dhanashree Petare", email: "dhanashree@example.com", role: "Employee" },
  { id: 5, name: "Yogiraj Chaukhande", email: "yogiraj@example.com", role: "Employee" },
];

const getNextUserId = () => Math.max(...users.map((user) => user.id), 0) + 1;

// POST /auth/login
app.post("/auth/login", (req, res) => {
  const { email, role } = req.body;

  const user = users.find(
    (u) => u.email === email && u.role === role
  );

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign(
    { userId: user.id, name: user.name, role: user.role },
    SECRET_KEY,
    { expiresIn: "24h" }
  );

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

// POST /auth/register
app.post("/auth/register", (req, res) => {
  const { name, email, role } = req.body;

  if (!name || !email || !role) {
    return res.status(400).json({ message: "Name, email, and role are required" });
  }

  const existingUser = users.find((user) => user.email === email);
  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  const user = {
    id: getNextUserId(),
    name,
    email,
    role,
  };

  users.push(user);

  const token = jwt.sign(
    { userId: user.id, name: user.name, role: user.role },
    SECRET_KEY,
    { expiresIn: "24h" }
  );

  res.status(201).json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

// GET /auth/me
app.get("/auth/me", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.sendStatus(401);

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    res.json({
      userId: decoded.userId,
      name: decoded.name,
      role: decoded.role,
    });
  } catch (err) {
    res.sendStatus(403);
  }
});

app.listen(PORT, () => {
  console.log(`✅ Platform auth server running on http://localhost:${PORT}`);
});

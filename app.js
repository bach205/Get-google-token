import 'dotenv/config'
import express from "express";
import session from "express-session";
import passport from "passport";
import path from "path";
import { fileURLToPath } from "url";


import authRoutes from "./routes/authRoutes.js";
// import driveRoutes from "./routes/drive.js";
import "./config/passport.js"; // load cấu hình passport
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({ secret: "SECRET", resave: false, saveUninitialized: true }));
app.use(passport.initialize());
app.use(passport.session());

// Views
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Routes
app.use("/auth", authRoutes);
// app.use("/drive", driveRoutes);

app.get("/", (req, res) => res.render("index"));

app.listen(3000, () => console.log("Server chạy tại http://localhost:3000"));
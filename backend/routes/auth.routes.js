//create all the routes for auth
import e from "express";
import express from "express";
import { getProfile, login, logout, register } from "../controllers/auth.controller.js";
import { authMiddleware } from "../middleware/Authmiddlewere.js";

const authRoutes = express.Router();

authRoutes.post("/register", register);

authRoutes.post("/login", login);

authRoutes.post("/logout", authMiddleware, logout);

authRoutes.get("/profile", authMiddleware, getProfile);

export default authRoutes;

import express from "express";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes.js";
import groupMemberRouter from "./routes/Groupmem.routes.js";
import GroupRouter from "./routes/group.routes.js";
import cookieParser from "cookie-parser";
import applicationsRouter from "./routes/applications.route.js";
import noticeRouter from "./routes/notice.route.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/groupmember", groupMemberRouter);
app.use("/api/v1/group", GroupRouter);
app.use("/api/v1/application", applicationsRouter);
app.use("/api/v1/notices", noticeRouter);  

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

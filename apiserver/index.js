import express from "express";

import bodyParser from "body-parser";
import cors from "cors";
import authRouter from "./auth.js"
import productRouter from "./product.js"
import customerRouter from "./customer.js";

const app = express();
const PORT = 3000;

app.use(cors({ origin: "http://127.0.0.1:5500" }));
app.use(bodyParser.json());
app.use(express.static("public"));
app.use("/uploads", express.static("public/uploads"));



app.use("/auth",authRouter);
app.use("/product",productRouter);
app.use("/customer", customerRouter);

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

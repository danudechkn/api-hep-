import express from "express";
import { PatController } from "../controllers/ppkhosp/pat.controller";
import { TestController } from "../controllers/itppk/text.controller";
const router = express.Router();
// const apiLogger = require("../middleware/apiLogger");
// const {
//   authenticateToken,
//   authorizeRole,
// } = require("../middleware/authMiddleware");

//route
// router.use(authenticateToken, apiLogger, authorizeRole(1));

router.get("/test", TestController.getAll);

router.post("/test", TestController.create);

router.get("/test/:id", TestController.getOne);

router.put("/test/:id", TestController.update);

router.delete("/test/:id", TestController.delete);

export default router;

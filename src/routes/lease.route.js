const express = require("express");
const router = express.Router();

const LeaseController = require(
  "../controllers/lease.controller"
);
const upload = require("../middlewares/upload");

router.post(
  "/",
   upload({
  folder: "uploads/documents",
  type: "pdf",
}).single("document"),
  LeaseController.create
);

router.post(
  "/:leaseId/renew",
  LeaseController.renew
);

router.patch(
  "/:leaseId/terminate",
  LeaseController.terminate
);

module.exports = router;
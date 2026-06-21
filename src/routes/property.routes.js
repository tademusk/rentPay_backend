const router =
  require("express").Router();

const PropertyController =
  require(
    "../controllers/property.controller"
  );
const authMiddleware = require("../middlewares/authMiddleware");
const upload = require("../middlewares/upload");

router.post(
  "/",
  authMiddleware,
 upload({
  folder: "uploads/properties",
  type: "image",
}).single("image"),
  PropertyController.create
);

router.get(
  "/",
  PropertyController.getPaginated
);

router.get(
  "/:id",
  PropertyController.getById
);

router.put(
  "/:id",
  PropertyController.update
);

router.patch(
  "/:id/status",
  PropertyController.changeStatus
);

router.delete(
  "/:id",
  PropertyController.remove
);

module.exports = router;
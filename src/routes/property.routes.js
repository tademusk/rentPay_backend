const router =
  require("express").Router();

const PropertyController =
  require(
    "../controllers/property.controller"
  );
const authMiddleware = require("../middlewares/authMiddleware");

router.post(
  "/",
  authMiddleware,
  PropertyController.create
);

router.get(
  "/",
  PropertyController.getAll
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
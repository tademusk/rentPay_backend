const router =
  require("express").Router();

const FloorController =
  require(
    "../controllers/floor.controller"
  );

router.post(
  "/",
  FloorController.create
);

router.get(
  "/",
  FloorController.getAll
);

router.get(
  "/property/:propertyId",
  FloorController.getByProperty
);

router.get(
  "/:id",
  FloorController.getById
);

router.put(
  "/:id",
  FloorController.update
);

router.delete(
  "/:id",
  FloorController.remove
);

module.exports = router;
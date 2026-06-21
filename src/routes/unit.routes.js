const router =
  require("express").Router();

const UnitController =
  require(
    "../controllers/unit.controller"
  );

router.post(
  "/",
  UnitController.create
);

router.get(
  "/",
  UnitController.getAll
);

router.get(
  "/floor/:floorId",
  UnitController.getByFloor
);

router.get(
  "/:id",
  UnitController.getById
);

router.put(
  "/:id",
  UnitController.update
);

router.patch(
  "/:id/status",
  UnitController.changeStatus
);

router.patch(
  "/:id/archive",
  UnitController.archive
);

router.delete(
  "/:id",
  UnitController.remove
);

module.exports = router;
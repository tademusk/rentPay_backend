const router =
  require("express").Router();

const TenantController =
  require(
    "../controllers/tenant.controller"
  );

router.post(
  "/",
  TenantController.create
);

router.get(
  "/",
  TenantController.getAll
);

router.get(
  "/unit/:unitId",
  TenantController.getByUnit
);

router.get(
  "/:id",
  TenantController.getById
);

router.put(
  "/:id",
  TenantController.update
);

router.delete(
  "/:id",
  TenantController.remove
);

router.patch(
  "/:id/restore",
  TenantController.restore
);

module.exports = router;
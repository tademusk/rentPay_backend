const router =
  require("express").Router();

const TenantController =
  require(
    "../controllers/tenant.controller"
  );
const authMiddleware = require("../middlewares/authMiddleware");
const uploadFactory = require("../middlewares/upload");

router.post(
  "/",
  authMiddleware,
  uploadFactory({
  folder: "uploads/tenants",
  type: "both",
}).fields([
  {
    name: "profile_image",
    maxCount: 1,
  },
  {
    name: "id_card",
    maxCount: 1,
  },
]),
  TenantController.create
);

router.get(
  "/",
  authMiddleware,
  TenantController.getAll
);
router.get(
  "/documents",
  // authMiddleware,
  TenantController.getAllDocuments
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
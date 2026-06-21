const router =
  require("express").Router();

const UserController =
  require("../controllers/user.controller");

router.get(
  "/:id",
  UserController.getById
);

router.put(
  "/:id",
  UserController.update
);

router.patch(
  "/:id/status",
  UserController.changeStatus
);

router.delete(
  "/:id",
  UserController.remove
);

module.exports = router;
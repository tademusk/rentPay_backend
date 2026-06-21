const { User } = require("../models");

class UserController {
  static async getById(
    req,
    res
  ) {
    try {
      const user =
        await User.findByPk(
          req.params.id,
          {
            attributes: {
              exclude: [
                "password",
              ],
            },
          }
        );

      if (!user) {
        return res.status(404).json({
          success: false,
          message:
            "User not found",
        });
      }

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  static async update(
    req,
    res
  ) {
    try {
      const user =
        await User.findByPk(
          req.params.id
        );

      if (!user) {
        return res.status(404).json({
          success: false,
          message:
            "User not found",
        });
      }

      await user.update(
        req.body
      );

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  static async changeStatus(
    req,
    res
  ) {
    try {
      const { status } =
        req.body;

      const user =
        await User.findByPk(
          req.params.id
        );

      if (!user) {
        return res.status(404).json({
          success: false,
          message:
            "User not found",
        });
      }

      await user.update({
        status,
      });

      res.json({
        success: true,
        message:
          "Status updated",
        data: user,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  static async remove(
    req,
    res
  ) {
    try {
      const user =
        await User.findByPk(
          req.params.id
        );

      if (!user) {
        return res.status(404).json({
          success: false,
          message:
            "User not found",
        });
      }

      await user.destroy();

      res.json({
        success: true,
        message:
          "User deleted",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = UserController;
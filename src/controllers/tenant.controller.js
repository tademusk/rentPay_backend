const {
  Tenant,
  Unit,
  User,
} = require("../models");

class TenantController {
  // Create Tenant
  static async create(req, res) {
    try {
      const {
        unit_id,
      } = req.body;

      const unit =
        await Unit.findByPk(
          unit_id
        );

      if (!unit) {
        return res.status(404).json({
          success: false,
          message:
            "Unit not found",
        });
      }

      const tenant =
        await Tenant.create({
          ...req.body,
          added_by:
            req.user?.id ||
            req.body.added_by,
          added_date:
            new Date(),
        });

      return res.status(201).json({
        success: true,
        data: tenant,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }

  // Get All Tenants
  static async getAll(req, res) {
    try {
      const tenants =
        await Tenant.findAll({
          where: {
            is_deleted: false,
          },
          include: [
            {
              model: Unit,
              as: "unit",
            },
            {
              model: User,
              as: "creator",
              attributes: [
                "id",
                "full_name_or_company",
                "email",
              ],
            },
          ],
          order: [
            ["created_at", "DESC"],
          ],
        });

      return res.json({
        success: true,
        data: tenants,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }

  // Get Tenant By ID
  static async getById(
    req,
    res
  ) {
    try {
      const tenant =
        await Tenant.findByPk(
          req.params.id,
          {
            include: [
              {
                model: Unit,
                as: "unit",
              },
              {
                model: User,
                as: "creator",
                attributes: [
                  "id",
                  "full_name_or_company",
                ],
              },
            ],
          }
        );

      if (!tenant) {
        return res.status(404).json({
          success: false,
          message:
            "Tenant not found",
        });
      }

      return res.json({
        success: true,
        data: tenant,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }

  // Get Tenants By Unit
  static async getByUnit(
    req,
    res
  ) {
    try {
      const tenants =
        await Tenant.findAll({
          where: {
            unit_id:
              req.params.unitId,
            is_deleted: false,
          },
        });

      return res.json({
        success: true,
        data: tenants,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }

  // Update Tenant
  static async update(
    req,
    res
  ) {
    try {
      const tenant =
        await Tenant.findByPk(
          req.params.id
        );

      if (!tenant) {
        return res.status(404).json({
          success: false,
          message:
            "Tenant not found",
        });
      }

      await tenant.update(
        req.body
      );

      return res.json({
        success: true,
        data: tenant,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }

  // Soft Delete Tenant
  static async remove(
    req,
    res
  ) {
    try {
      const tenant =
        await Tenant.findByPk(
          req.params.id
        );

      if (!tenant) {
        return res.status(404).json({
          success: false,
          message:
            "Tenant not found",
        });
      }

      await tenant.update({
        is_deleted: true,
        deleted_at:
          new Date(),
      });

      return res.json({
        success: true,
        message:
          "Tenant deleted successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }

  // Restore Tenant
  static async restore(
    req,
    res
  ) {
    try {
      const tenant =
        await Tenant.findByPk(
          req.params.id
        );

      if (!tenant) {
        return res.status(404).json({
          success: false,
          message:
            "Tenant not found",
        });
      }

      await tenant.update({
        is_deleted: false,
        deleted_at: null,
      });

      return res.json({
        success: true,
        message:
          "Tenant restored",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }
}

module.exports =
  TenantController;
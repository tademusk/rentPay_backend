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
        name,
        phone,
        email,
        telegram_username,
        address,
        unit_id,
      } = req.body;

      if (!name || !phone) {
        return res.status(400).json({
          success: false,
          message: "Name and phone are required",
        });
      }
      const { Op } = require("sequelize");

      const existingTenant =
        await Tenant.findOne({
          where: {
            added_by: req.user.id,
            [Op.or]: [
              { phone },
              ...(email
                ? [{ email }]
                : []),
            ],
            is_deleted: false,
          },
        });

      if (existingTenant) {
        return res.status(400).json({
          success: false,
          message:
            existingTenant.phone ===
              phone
              ? "Tenant with this phone already exists"
              : "Tenant with this email already exists",
        });
      }
      const profile =
        req.files?.profile_image?.[0]
          ? `/uploads/tenants/${req.files.profile_image[0].filename}`
          : null;

      const idCardFile = req.files?.id_card?.[0];

      const id_card = idCardFile ? `/uploads/tenants/${idCardFile.filename}` : null;

      const typeOdIdcard = idCardFile ? idCardFile.filename.endsWith('.pdf') : false;
console.log(req.user
);

      const tenant =
        await Tenant.create({
          name,
          phone,
          email,
          telegram_username,
          address,
          profile,
          id_card,
          is_pdf_idcard_type: typeOdIdcard,
          added_by: req.user.id,
          added_date: new Date(),
        });

      if (unit_id) {
        const unit =
          await Unit.findByPk(
            unit_id
          );

      }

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
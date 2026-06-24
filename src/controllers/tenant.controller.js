const {
  Tenant,
  Unit,
  User,
  Document,
  Lease,
  Floor,
  Property,
} = require("../models");
const { Op } = require("sequelize");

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

      const doc = await Document.create({
        file_url: id_card,
        media_type: typeOdIdcard ? "pdf" : "photo"
      })

      const tenant =
        await Tenant.create({
          name,
          phone,
          email,
          telegram_username,
          address,
          profile,
          added_by: req.user.id,
          added_date: new Date(),
          document_id: doc.id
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
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;
      const search = req.query.search?.trim();

      const where = {
        is_deleted: false,
        added_by: req.user.id,
      };

      if (search) {
        where[Op.or] = [
          {
            full_name: {
              [Op.like]: `%${search}%`,
            },
          },
          {
            phone: {
              [Op.like]: `%${search}%`,
            },
          },
          {
            email: {
              [Op.like]: `%${search}%`,
            },
          },
        ];
      }

      const { count, rows } =
        await Tenant.findAndCountAll({
          where,
          attributes: [
            "id",
            "profile",
            "name",
            "phone",
            "email",
            "createdAt"
          ],
          include: [
            {
              model: Lease,
              as: "leases",
              attributes: [
                "id",
                "status",
                "unit_id",
              ],
            },
          ],
          order: [
            ["createdAt", "DESC"],
          ],
          limit,
          offset,
          distinct: true,
        });

      const data = rows.map((tenant) => {
        const activeLeaseCount =
          tenant.leases.filter(
            (lease) =>
              lease.status === "active"
          ).length;

        const totalUnits = new Set(
          tenant.leases.map(
            (lease) => lease.unit_id
          )
        ).size;

        return {
          id: tenant.id,
          profile: tenant.profile,
          name: tenant.name,
          phone: tenant.phone,
          activeLeaseCount,
          totalUnits,
        };
      });

      return res.json({
        success: true,
        pagination: {
          page,
          limit,
          totalItems: count,
          totalPages: Math.ceil(
            count / limit
          ),
        },
        data,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
  static async getById(req, res) {
    try {
      const { id } = req.params;

      const tenant =
        await Tenant.findOne({
          where: {
            id,
            is_deleted: false,
          },
          include: [
            {
              model: User,
              as: "creator",
              attributes: [
                "id",
                "full_name_or_company",
                "email",

              ],
            },
            {
              model: Lease,
              as: "leases",
              include: [
                {
                  model: Unit,
                  as: "unit",
                  include: [
                    {
                      model: Floor,
                      as: "floor",
                      include: [
                        {
                          model: Property,
                          as: "property",
                          attributes: [
                            "id",
                            "name",
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        });

      if (!tenant) {
        return res.status(404).json({
          success: false,
          message:
            "Tenant not found",
        });
      }

      const activeLeases =
        tenant.leases.filter(
          (lease) =>
            lease.status === "active"
        );

      let leaseStatus = activeLeases?.map((activeLease) => {
        if (activeLease) {
          const today = new Date();
          const endDate = new Date(
            activeLease.end_date
          );

          const daysRemaining = Math.max(

            Math.ceil(
              (endDate - today) /
              (1000 * 60 * 60 * 24)
            )
          );

          return {
            leaseId: activeLease.id,
            start_date:
              activeLease.start_date,
            end_date:
              activeLease.end_date,
            rent_amount:
              activeLease.rent_amount,
            rentT_type:
              activeLease.rent_type,
            days_remaining: daysRemaining,
            expiring_soon:
              daysRemaining <= 60 && daysRemaining > 0,
            expired: daysRemaining <= 0,
          };
        }
      });




      const completedLeases =
        tenant.leases.filter(
          (lease) =>
            lease.status ===
            "completed"
        ).length;

      const terminatedLeases =
        tenant.leases.filter(
          (lease) =>
            lease.status ===
            "terminated"
        ).length;

      const leasedUnits =
        tenant.leases.map(
          (lease) => ({
            leaseId: lease.id,
            status: lease.status,
            startDate:
              lease.start_date,
            endDate:
              lease.end_date,
            rent_amount:
              lease.rent_amount,
            rentType:
              lease.rent_type,

            unit: {
              id: lease.unit?.id,
              unit_name:
                lease.unit
                  ?.unit_name,
              size:
                lease.unit
                  ?.size,
            },

            floor: {
              id: lease.unit?.floor
                ?.id,
              name: lease.unit?.floor
                ?.name,
            },

            property: {
              id: lease.unit?.floor
                ?.property?.id,
              name: lease.unit?.floor
                ?.property?.name,
            },
          })
        );

      // const paymentHistory =
      //   await Payment.findAll({
      //     where: {
      //       tenant_id: id,
      //     },
      //     order: [
      //       ["created_at", "DESC"],
      //     ],
      //   });
      const total_rent_amount = leasedUnits?.reduce((sum, unit) => sum + (Number(unit.rent_amount) || 0), 0) || 0;
      return res.json({
        success: true,
        data: {
          tenant: {
            id: tenant.id,
            profile:
              tenant.profile,
            name:
              tenant.name,
            email:
              tenant.email,
            phone:
              tenant.phone,
            paymentCode:
              tenant.payment_code,

            creator:
              tenant.creator,
          },

          leaseSummary: {
            total:
              tenant.leases.length,
            active:
              activeLeases.length,
            completed:
              completedLeases,
            terminated:
              terminatedLeases,
          },
          leaseStatus,

          leasedUnits,

          paymentHistory: [],
          total_rent_amount
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }
static async getAllDocuments(req, res) {
  try {
    const tenants = await Tenant.findAll({
      where: {
        is_deleted: false,
        // added_by: req.user.id
      },
      include: [
        {
          model: Document,
          as: "document",
          attributes: [
            "id",
            "file_url",
            "media_type",
         
          ],
        },
        {
          model: Lease,
          as: "leases",
          include: [
            {
              model: Document,
              as: "document",
              attributes: [
                "id",
                "file_url",
                "media_type",
              
              ],
            },
            {
              model: Unit,
              as: "unit",
              attributes: [
                "id",
                "unit_name",
              ],
              include: [
                {
                  model: Floor,
                  as: "floor",
                  attributes: [
                    "id",
                    "name",
                  ],
                  include: [
                    {
                      model: Property,
                      as: "property",
                      attributes: [
                        "id",
                        "name",
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
      order: [["created_at", "DESC"]],
    });

    const data = tenants.map(
      (tenant) => ({
        tenant: {
          id: tenant.id,
          name: tenant.name,
          profile: tenant.profile,
          phone: tenant.phone,
          email: tenant.email,
          payment_code:
            tenant.payment_code,

          id_document:
            tenant.document
              ? {
                  id:
                    tenant.document.id,
                  file_url:
                    tenant.document
                      .file_url,
                  media_type:
                    tenant.document
                      .media_type,
                 
                }
              : null,
        },

        lease_documents:
          tenant.leases.map(
            (lease) => ({
              lease_id:
                lease.id,

              property_name:
                lease.unit?.floor
                  ?.property
                  ?.name,

              floor_name:
                lease.unit?.floor
                  ?.name,

              unit_name:
                lease.unit
                  ?.unit_name,

              document:
                lease.document
                  ? {
                      id:
                        lease.document
                          .id,
                      file_url:
                        lease.document
                          .file_url,
                      media_type:
                        lease.document
                          .media_type,
                      
                    }
                  : null,
            })
          ),
      })
    );

    return res.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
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

  static async getTenantsDocument(req, res) {
    try {
      const tenant = await Tenant.findByPk(
        req.params.id,
        {
          include: [
            {
              model: Document,
              as: "documents",
            },
          ],
        }
      );

      if (!tenant) {
        return res.status(404).json({
          success: false,
          message: "Tenant not found",
        });
      }

      const today = new Date();

      const activeLeases =
        await Lease.count({
          where: {
            tenant_id: tenant.id,
            start_date: {
              [Op.lte]: today,
            },
            end_date: {
              [Op.gte]: today,
            },
          },
        });

      const thirtyDays = new Date();
      thirtyDays.setDate(
        thirtyDays.getDate() + 30
      );

      const expiringSoon =
        await Lease.count({
          where: {
            tenant_id: tenant.id,
            end_date: {
              [Op.between]: [
                today,
                thirtyDays,
              ],
            },
          },
        });

      return res.json({
        success: true,
        data: {
          ...tenant.toJSON(),

          documents: {
            profile:
              tenant.profile,
            id_card:
              tenant.id_card,
          },

          stats: {
            active_leases:
              activeLeases,
            expiring_soon:
              expiringSoon,
          },
        },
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
const {
  Property,
  User,
  Floor,
  Unit,
} = require("../models");

class PropertyController {
  // Create Property
  static async create(req, res) {
  try {
    const { name, type, address } = req.body;

    // -----------------------
    // Validate required fields
    // -----------------------
    if (!name || !type || !address) {
      return res.status(400).json({
        success: false,
        message: "name, type, and address are required",
      });
    }

    // -----------------------
    // Validate file
    // -----------------------
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Cover image is required",
      });
    }

    const cover_photo = `/uploads/properties/${req.file.filename}`;

    // -----------------------
    // Create property
    // -----------------------
    const property = await Property.create({
      name,
      type,
      address,
      cover_photo,
      user_id: req.user?.id || req.body.user_id,
      description: req.body.description || null,
      is_multi_unit: req.body.is_multi_unit ?? true,
    });

    return res.status(201).json({
      success: true,
      data: property,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

  // Get All Properties
  static async getAll(
    req,
    res
  ) {
    try {
      const properties =
        await Property.findAll({
          include: [
            {
              model: User,
              as: "owner",
              attributes: [
                "id",
                "full_name_or_company",
                "email",
                "phone",
              ],
            },
          ],
          order: [
            ["created_at", "DESC"],
          ],
        });

      return res.json({
        success: true,
        data: properties,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Update Property
  static async update(
    req,
    res
  ) {
    try {
      const property =
        await Property.findByPk(
          req.params.id
        );

      if (!property) {
        return res.status(404).json({
          success: false,
          message:
            "Property not found",
        });
      }

      await property.update(
        req.body
      );

      return res.json({
        success: true,
        data: property,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Change Status
  static async changeStatus(
    req,
    res
  ) {
    try {
      const property =
        await Property.findByPk(
          req.params.id
        );

      if (!property) {
        return res.status(404).json({
          success: false,
          message:
            "Property not found",
        });
      }

      await property.update({
        status:
          req.body.status,
      });

      return res.json({
        success: true,
        message:
          "Property status updated",
        data: property,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Delete Property
  static async remove(
    req,
    res
  ) {
    try {
      const property =
        await Property.findByPk(
          req.params.id
        );

      if (!property) {
        return res.status(404).json({
          success: false,
          message:
            "Property not found",
        });
      }

      await property.destroy();

      return res.json({
        success: true,
        message:
          "Property deleted successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
  static async getPaginated(
    req,
    res
  ) {
    try {
      let {
        page = 1,
        limit = 10,
        search = "",
      } = req.query;

      page = parseInt(page);
      limit = parseInt(limit);

      const offset =
        (page - 1) * limit;

      // -----------------------------
      // Get properties with relations
      // -----------------------------
      const {
        rows,
        count,
      } =
        await Property.findAndCountAll(
          {
            where: search
              ? {
                  name: sequelize.where(
                    sequelize.fn(
                      "LOWER",
                      sequelize.col(
                        "name"
                      )
                    ),
                    "LIKE",
                    `%${search.toLowerCase()}%`
                  ),
                }
              : {},
            include: [
              {
                model: Floor,
                as: "floors",
                include: [
                  {
                    model: Unit,
                    as: "units",
                  },
                ],
              },
            ],
            limit,
            offset,
            distinct: true,
            order: [
              [
                "created_at",
                "DESC",
              ],
            ],
          }
        );

      // -----------------------------
      // Format response
      // -----------------------------
     const formatted = rows.map((property) => {
  let totalUnits = 0;
  let occupiedUnits = 0;

  let monthlyRentTotal = 0;
  let receivedRent = 0;
  let overdue = 0;

  property.floors?.forEach((floor) => {
    floor.units?.forEach((unit) => {
      totalUnits++;

      const occupied =
        unit.status === "occupied" ||
        unit.current_tenant_id;

      if (occupied) {
        occupiedUnits++;
      }

      const rent = Number(
        unit.monthly_rent || 0
      );

      monthlyRentTotal += rent;

      if (occupied) {
        receivedRent += rent;
      } else {
        overdue += rent;
      }
    });
  });

  const occupancyPct =
    totalUnits > 0
      ? Math.round(
          (occupiedUnits /
            totalUnits) *
            100
        )
      : 0;

  const rentPct =
    monthlyRentTotal > 0
      ? Math.round(
          (receivedRent /
            monthlyRentTotal) *
            100
        )
      : 0;

  return {
    id: property.id,
    name: property.name,
    address: property.address,
    type: property.type,
      cover_photo: property.cover_photo,
    unitType: property.is_multi_unit
      ? "MULTI UNIT"
      : "SINGLE",

    occupied: occupiedUnits,
    total: totalUnits,
    pct: occupancyPct,

    received: receivedRent,
    rentTotal: monthlyRentTotal,
    rentPct,

    payStatus:
      overdue > 0
        ? "Overdue"
        : "Clear",
  };
});

      return res.json({
        success: true,
        page,
        limit,
        total: count,
        pages: Math.ceil(
          count / limit
        ),
        data: formatted,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }

    
  }
   static async getById(
    req,
    res
  ) {
    try {
      const property =
        await Property.findByPk(
          req.params.id,
          {
            include: [
              {
                model: Floor,
                as: "floors",
                include: [
                  {
                    model: Unit,
                    as: "units",
                
                  },
                ],
              },
            ],
            order: [
              [
                { model: Floor, as: "floors" },
                "created_at",
                "ASC",
              ],
              [
                { model: Floor, as: "floors" },
                { model: Unit, as: "units" },
                "unit_name",
                "ASC",
              ],
            ],
          }
        );

      if (!property) {
        return res.status(404).json({
          success: false,
          message:
            "Property not found",
        });
      }

      let totalUnits = 0;
      let occupiedUnits = 0;
      let vacantUnits = 0;
      let expectedRent = 0;

      const floors =
        property.floors.map(
          (floor) => {
            let floorUnits = 0;
            let floorOccupied = 0;

            const units =
              floor.units.map(
                (unit) => {
                  floorUnits++;
                  totalUnits++;
                  let unitStatus="vacant"
                  if (!unit.is_vacant) {
                    unitStatus="occupied"
                    floorOccupied++;
                    occupiedUnits++;
                  } else {
                    vacantUnits++;
                  }

                  expectedRent +=
                    Number(
                      unit.monthly_rent ||
                        0
                    );

                  return {
                    id: unit.id,
                    unit_name:
                      unit.unit_name,
                    unit_type:
                      unit.unit_type,
                    size: unit.size,
                    rent_amount:
                      unit.rent_amount,
                    status:unitStatus,

                  };
                }
              );

            return {
              id: floor.id,
              name: floor.name,
              label:
                floor.label,

              total_units:
                floorUnits,

              occupied_units:
                floorOccupied,

              units,
            };
          }
        );

      return res.json({
        success: true,
        data: {
          id: property.id,
          name: property.name,
          address:
            property.address,
          type: property.type,
          description:
            property.description,
          cover_photo:
            property.cover_photo,

          summary: {
            total_units:
              totalUnits,

            occupied_units:
              occupiedUnits,

            vacant_units:
              vacantUnits,

            occupancy_rate:
              totalUnits > 0
                ? Math.round(
                    (occupiedUnits /
                      totalUnits) *
                      100
                  )
                : 0,

            expected_rent:
              expectedRent,
          },

          floors,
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
  PropertyController;
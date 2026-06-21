const {
  Floor,
  Property,
  Unit,
} = require("../models");

class FloorController {
  // Create Floor
  static async create(
    req,
    res
  ) {
    try {
      const {
        property_id,
        name,
        label,
      } = req.body;
      if (!property_id || !name || !label) {
        return res.status(400).json({
          success: false,
          message:
            "All fields are required",
        });
      }
      const property =
        await Property.findByPk(
          property_id
        );

      if (!property) {
        return res.status(404).json({
          success: false,
          message:
            "Property not found",
        });
      }

      const floor =
        await Floor.create({
          property_id,
          name,
          label,
        });

      return res.status(201).json({
        success: true,
        data: floor,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get All Floors
  static async getAll(
    req,
    res
  ) {
    try {
      const floors =
        await Floor.findAll({
          include: [
            {
              model: Property,
              as: "property",
            },
          ],
          order: [
            ["created_at", "DESC"],
          ],
        });

      return res.json({
        success: true,
        data: floors,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get Floors By Property
  static async getByProperty(
    req,
    res
  ) {
    try {
      const floors =
        await Floor.findAll({
          where: {
            property_id:
              req.params.propertyId,
          },
          include: [
            {
              model: Unit,
              as: "units",
            },
          ],
        });

      return res.json({
        success: true,
        data: floors,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get Floor By Id
  static async getById(
    req,
    res
  ) {
    try {
      const floor =
        await Floor.findByPk(
          req.params.id,
          {
            include: [
              {
                model: Property,
                as: "property",
              },
              {
                model: Unit,
                as: "units",
              },
            ],
          }
        );

      if (!floor) {
        return res.status(404).json({
          success: false,
          message:
            "Floor not found",
        });
      }

      return res.json({
        success: true,
        data: floor,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Update Floor
  static async update(
    req,
    res
  ) {
    try {
      const floor =
        await Floor.findByPk(
          req.params.id
        );

      if (!floor) {
        return res.status(404).json({
          success: false,
          message:
            "Floor not found",
        });
      }

      await floor.update(
        req.body
      );

      return res.json({
        success: true,
        data: floor,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Delete Floor
  static async remove(
    req,
    res
  ) {
    try {
      const floor =
        await Floor.findByPk(
          req.params.id
        );

      if (!floor) {
        return res.status(404).json({
          success: false,
          message:
            "Floor not found",
        });
      }

      await floor.destroy();

      return res.json({
        success: true,
        message:
          "Floor deleted successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports =
  FloorController;
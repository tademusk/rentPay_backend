const {
  Property,
  User,
} = require("../models");

class PropertyController {
  // Create Property
  static async create(
    req,
    res
  ) {
    try {
      const property =
        await Property.create({
          ...req.body,
          user_id:
            req.user?.id ||
            req.body.user_id,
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

  // Get Property By Id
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
          }
        );

      if (!property) {
        return res.status(404).json({
          success: false,
          message:
            "Property not found",
        });
      }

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
}

module.exports =
  PropertyController;
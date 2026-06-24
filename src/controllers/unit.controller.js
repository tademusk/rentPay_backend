const {
  Unit,
  Floor,
} = require("../models");

class UnitController {
  // Create Unit
  static async create(req, res) {
    try {
      const {size,unit_name ,unit_type ,rent_amount,floor_id}=req.body
      const floor =
        await Floor.findByPk(
        floor_id
        );

      if (!floor) {
        return res.status(404).json({
          success: false,
          message:
            "Floor not found",
        });
      }
       if (!unit_name || !unit_type || !rent_amount) {
        return res.status(400).json({
          success: false,
          message:
            "All fields are required",
        });
      }

      const unit =
        await Unit.create({size,unit_name ,unit_type ,rent_amount,floor_id}
        );

      return res.status(201).json({
        success: true,
        data: unit,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get All Units
  static async getAll(req, res) {
    try {
      const units =
        await Unit.findAll({
          include: [
            {
              model: Floor,
              as: "floor",
            },
          ],
          order: [
            ["created_at", "DESC"],
          ],
        });

      return res.json({
        success: true,
        data: units,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get Units By Floor
  static async getByFloor(
    req,
    res
  ) {
    try {
      const query=req.query
      console.log({...query}, req.params.floorId,);
      
    
      
      const units =
        await Unit.findAll({
          where: {
            floor_id:
              req.params.floorId,
              is_vacant:Boolean(query.is_vacant)
              
          },
          order: [
            ["unit_name", "ASC"],
          ],
        });

      return res.json({
        success: true,
        data: units,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get Unit By Id
  static async getById(
    req,
    res
  ) {
    try {
      const unit =
        await Unit.findByPk(
          req.params.id,
          {
            include: [
              {
                model: Floor,
                as: "floor",
              },
            ],
          }
        );

      if (!unit) {
        return res.status(404).json({
          success: false,
          message:
            "Unit not found",
        });
      }

      return res.json({
        success: true,
        data: unit,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Update Unit
  static async update(
    req,
    res
  ) {
    try {
      const unit =
        await Unit.findByPk(
          req.params.id
        );

      if (!unit) {
        return res.status(404).json({
          success: false,
          message:
            "Unit not found",
        });
      }

      await unit.update(
        req.body
      );

      return res.json({
        success: true,
        data: unit,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Change Unit Status
  static async changeStatus(
    req,
    res
  ) {
    try {
      const unit =
        await Unit.findByPk(
          req.params.id
        );

      if (!unit) {
        return res.status(404).json({
          success: false,
          message:
            "Unit not found",
        });
      }

      await unit.update({
        status:
          req.body.status,
      });

      return res.json({
        success: true,
        message:
          "Status updated",
        data: unit,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Archive Unit
  static async archive(
    req,
    res
  ) {
    try {
      const unit =
        await Unit.findByPk(
          req.params.id
        );

      if (!unit) {
        return res.status(404).json({
          success: false,
          message:
            "Unit not found",
        });
      }

      await unit.update({
        is_archived: true,
      });

      return res.json({
        success: true,
        message:
          "Unit archived",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Delete Unit
  static async remove(
    req,
    res
  ) {
    try {
      const unit =
        await Unit.findByPk(
          req.params.id
        );

      if (!unit) {
        return res.status(404).json({
          success: false,
          message:
            "Unit not found",
        });
      }

      await unit.destroy();

      return res.json({
        success: true,
        message:
          "Unit deleted successfully",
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
  UnitController;
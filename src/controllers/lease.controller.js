const {
  Lease,
  Unit,
  Tenant,
  Document,
} = require("../models");

class LeaseController {
  static async create(req, res) {
    try {
        console.log(req.body);
        
      const {
        tenant_id,
        unit_id,
        start_date,
        end_date,
        rent_amount,
        rent_type,
      } = req.body;
       const doc_path= `/uploads/documents/${req.file.filename}`;
       const document=await Document.create({
        file_url:doc_path,
        media_type:'pdf'
       })
       


      const tenant =
        await Tenant.findByPk(
          tenant_id
        );

      if (!tenant) {
        return res.status(404).json({
          success: false,
          message:
            "Tenant not found",
        });
      }

      const unit =
        await Unit.findByPk(unit_id);

      if (!unit) {
        return res.status(404).json({
          success: false,
          message:
            "Unit not found",
        });
      }

      const activeLease =
        await Lease.findOne({
          where: {
            unit_id,
            status: "active",
          },
        });

      if (activeLease) {
        return res.status(400).json({
          success: false,
          message:
            "Unit already leased",
        });
      }
      if (unit.is_archived) {
        return res.status(400).json({
          success: false,
          message:
            "Unit is archieved ",
        });
      }
      

      const lease =
        await Lease.create({
          tenant_id,
          unit_id,
          start_date,
          end_date,
          rent_amount,
          rent_type,
          payment_code: `LP-${Date.now()}`,
          document_id:document.id
        });
        unit.update({
            is_vacant:false,
            is_archived:false,
        })

      return res.status(201).json({
        success: true,
        data: lease,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }

  static async renew(req, res) {
    try {
      const { leaseId } =
        req.params;

      const {
        start_date,
        end_date,
        rent_amount,
      } = req.body;

      const oldLease =
        await Lease.findByPk(
          leaseId
        );

      if (!oldLease) {
        return res.status(404).json({
          success: false,
          message:
            "Lease not found",
        });
      }

      await oldLease.update({
        status: "renewaled",
      });

      const newLease =
        await Lease.create({
          tenant_id:
            oldLease.tenant_id,
          unit_id:
            oldLease.unit_id,
          start_date,
          end_date,
          rent_amount,
          rent_type:
            oldLease.rent_type,
          old_lease_id:
            oldLease.id,
          payment_code: `LP-${Date.now()}`,
          status: "active",
        });

      return res.json({
        success: true,
        data: newLease,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }

  static async terminate(
    req,
    res
  ) {
    try {
      const { leaseId } =
        req.params;

      const lease =
        await Lease.findByPk(
          leaseId
        );

      if (!lease) {
        return res.status(404).json({
          success: false,
          message:
            "Lease not found",
        });
      }

      await lease.update({
        status: "terminated",
      });

      return res.json({
        success: true,
        message:
          "Lease terminated",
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
  LeaseController;
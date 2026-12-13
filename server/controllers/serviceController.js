
import Service from "../models/Service.js";

export async function getServices(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = { isActive: true };

    if (category) filter.category = category;

    if (search?.trim()) {
      filter.name = {
        $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i"
      };
    }

    const services = await Service.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      count: services.length,
      services
    });
  } catch (error) {
    next(error);
  }
}

export async function getServiceById(req, res, next) {
  try {
    const service = await Service.findOne({
      _id: req.params.id,
      isActive: true
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    res.json({ success: true, service });
  } catch (error) {
    next(error);
  }
}

import ShippingSetting from "../models/ShippingSetting.js";

const getShippingRates = async (req, res) => {
  try {
    const rates = await ShippingSetting.find({}).sort({ wilayaCode: 1 });
    res.json(rates);
  } catch (error) {
    console.error("getShippingRates error:", error);
    res.status(500).json({ message: "Failed to fetch shipping rates" });
  }
};

const createShippingRate = async (req, res) => {
  try {
    const { wilayaCode, name, shippingCost, zone } = req.body;
    if (!wilayaCode || !name) {
      res.status(400).json({ message: "Wilaya code and name are required" });
      return;
    }
    const existing = await ShippingSetting.findOne({ wilayaCode: wilayaCode.trim() });
    if (existing) {
      res.status(409).json({ message: `Wilaya with code ${wilayaCode} already exists` });
      return;
    }
    const rate = await ShippingSetting.create({
      wilayaCode: wilayaCode.trim(),
      name: name.trim(),
      shippingCost: Number(shippingCost) || 500,
      zone: zone || "north",
    });
    res.status(201).json(rate);
  } catch (error) {
    console.error("createShippingRate error:", error);
    res.status(500).json({ message: "Failed to create shipping rate" });
  }
};

const updateShippingRate = async (req, res) => {
  try {
    const { shippingCost, name, zone } = req.body;
    if (shippingCost !== undefined && (isNaN(shippingCost) || shippingCost < 0)) {
      res.status(400).json({ message: "Please provide a valid shipping cost" });
      return;
    }

    const rate = await ShippingSetting.findById(req.params.id);
    if (!rate) {
      res.status(404).json({ message: "Wilaya shipping setting not found" });
      return;
    }

    if (shippingCost !== undefined) rate.shippingCost = Number(shippingCost);
    if (name !== undefined) rate.name = name.trim();
    if (zone !== undefined) rate.zone = zone;
    const updatedRate = await rate.save();
    res.json(updatedRate);
  } catch (error) {
    console.error("updateShippingRate error:", error);
    res.status(500).json({ message: "Failed to update shipping rate" });
  }
};

const deleteShippingRate = async (req, res) => {
  try {
    const rate = await ShippingSetting.findById(req.params.id);
    if (!rate) {
      res.status(404).json({ message: "Wilaya shipping setting not found" });
      return;
    }
    await ShippingSetting.findByIdAndDelete(req.params.id);
    res.json({ message: `Wilaya "${rate.name}" deleted successfully` });
  } catch (error) {
    console.error("deleteShippingRate error:", error);
    res.status(500).json({ message: "Failed to delete shipping rate" });
  }
};

const bulkUpdateZoneRates = async (req, res) => {
  try {
    const { zone, shippingCost } = req.body;
    if (!zone || shippingCost === undefined || isNaN(shippingCost) || shippingCost < 0) {
      res.status(400).json({ message: "Zone and valid shippingCost are required" });
      return;
    }
    const result = await ShippingSetting.updateMany(
      { zone },
      { $set: { shippingCost: Number(shippingCost) } },
    );
    res.json({
      message: `Updated ${result.modifiedCount} wilayas in zone "${zone}"`,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("bulkUpdateZoneRates error:", error);
    res.status(500).json({ message: "Failed to bulk update shipping rates" });
  }
};

export {
  getShippingRates,
  createShippingRate,
  updateShippingRate,
  deleteShippingRate,
  bulkUpdateZoneRates,
};

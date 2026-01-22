const Application = require("../models/Application");

// GET
exports.getApplications = async (req, res) => {
  const applications = await Application.find();
  res.json(applications);
};

// POST
exports.createApplication = async (req, res) => {
  const newApplication = await Application.create(req.body);
  res.status(201).json(newApplication);
};

// PUT
exports.updateApplication = async (req, res) => {
  const updatedApplication = await Application.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  if (!updatedApplication) {
    return res.status(404).json({ message: "Application not found" });
  }

  res.json(updatedApplication);
};

// DELETE
exports.deleteApplication = async (req, res) => {
  const deletedApplication = await Application.findByIdAndDelete(
    req.params.id
  );

  if (!deletedApplication) {
    return res.status(404).json({ message: "Application not found" });
  }

  res.json({ message: "Application deleted" });
};

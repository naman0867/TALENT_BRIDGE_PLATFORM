const { Company, User, Job } = require('../models');

// @POST /api/companies
const createCompany = async (req, res) => {
  try {
    const existing = await Company.findOne({ where: { ownerId: req.user.id } });
    if (existing) return res.status(400).json({ success: false, message: 'You already have a company profile' });
    const company = await Company.create({ ...req.body, ownerId: req.user.id });
    res.status(201).json({ success: true, company });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/companies
const getCompanies = async (req, res) => {
  try {
    const companies = await Company.findAll({
      include: [{ model: Job, as: 'jobs', where: { isActive: true }, required: false, attributes: ['id'] }],
      order: [['name', 'ASC']],
    });
    res.json({ success: true, companies });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/companies/:id
const getCompany = async (req, res) => {
  try {
    const company = await Company.findByPk(req.params.id, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
        { model: Job, as: 'jobs', where: { isActive: true }, required: false },
      ],
    });
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    res.json({ success: true, company });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/companies/:id
const updateCompany = async (req, res) => {
  try {
    const company = await Company.findByPk(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    if (company.ownerId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await company.update(req.body);
    res.json({ success: true, company });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createCompany, getCompanies, getCompany, updateCompany };

const { Op } = require('sequelize');
const { Job, Company, User, Application } = require('../models');

// @GET /api/jobs
const getJobs = async (req, res) => {
  try {
    const {
      keyword, location, type, category, experience,
      salaryMin, salaryMax, isRemote, page = 1, limit = 10,
    } = req.query;

    const where = { isActive: true };
    if (keyword) where[Op.or] = [
      { title: { [Op.like]: `%${keyword}%` } },
      { description: { [Op.like]: `%${keyword}%` } },
    ];
    if (location) where.location = { [Op.like]: `%${location}%` };
    if (type) where.type = type;
    if (category) where.category = { [Op.like]: `%${category}%` };
    if (experience) where.experience = experience;
    if (isRemote === 'true') where.isRemote = true;
    if (salaryMin) where.salaryMax = { [Op.gte]: parseInt(salaryMin) };
    if (salaryMax) where.salaryMin = { [Op.lte]: parseInt(salaryMax) };

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Job.findAndCountAll({
      where,
      include: [{ model: Company, as: 'company', attributes: ['id', 'name', 'logo', 'location', 'industry'] }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
    });

    res.json({
      success: true,
      total: count,
      page: parseInt(page),
      pages: Math.ceil(count / parseInt(limit)),
      jobs: rows,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/jobs/:id
const getJob = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id, {
      include: [
        { model: Company, as: 'company' },
        { model: User, as: 'postedBy', attributes: ['id', 'name', 'email'] },
      ],
    });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    await job.increment('views');
    res.json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/jobs  (employer only)
const createJob = async (req, res) => {
  try {
    const company = await Company.findOne({ where: { ownerId: req.user.id } });
    if (!company) return res.status(400).json({ success: false, message: 'Create a company profile first' });

    const job = await Job.create({
      ...req.body,
      companyId: company.id,
      postedById: req.user.id,
    });
    res.status(201).json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/jobs/:id
const updateJob = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.postedById !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await job.update(req.body);
    res.json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @DELETE /api/jobs/:id
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.postedById !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await job.destroy();
    res.json({ success: true, message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/jobs/employer/my-jobs
const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.findAll({
      where: { postedById: req.user.id },
      include: [
        { model: Company, as: 'company', attributes: ['id', 'name', 'logo'] },
        { model: Application, as: 'applications', attributes: ['id', 'status'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json({ success: true, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getJobs, getJob, createJob, updateJob, deleteJob, getMyJobs };

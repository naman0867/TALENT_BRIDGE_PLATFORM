const { Application, Job, User, Company } = require('../models');

// @POST /api/applications/:jobId  (jobseeker)
const applyForJob = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.jobId);
    if (!job || !job.isActive) return res.status(404).json({ success: false, message: 'Job not found or closed' });

    const existing = await Application.findOne({
      where: { jobId: req.params.jobId, applicantId: req.user.id },
    });
    if (existing) return res.status(400).json({ success: false, message: 'Already applied to this job' });

    const application = await Application.create({
      jobId: req.params.jobId,
      applicantId: req.user.id,
      coverLetter: req.body.coverLetter,
      resumeUrl: req.body.resumeUrl || req.user.resume,
    });
    res.status(201).json({ success: true, application });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/applications/my  (jobseeker)
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.findAll({
      where: { applicantId: req.user.id },
      include: [
        {
          model: Job,
          as: 'job',
          attributes: ['id', 'title', 'type', 'location', 'salaryMin', 'salaryMax'],
          include: [{ model: Company, as: 'company', attributes: ['id', 'name', 'logo'] }],
        },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json({ success: true, applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/applications/job/:jobId  (employer)
const getJobApplications = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.postedById !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    const applications = await Application.findAll({
      where: { jobId: req.params.jobId },
      include: [
        { model: User, as: 'applicant', attributes: ['id', 'name', 'email', 'avatar', 'phone', 'location', 'skills'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json({ success: true, applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/applications/:id/status  (employer)
const updateApplicationStatus = async (req, res) => {
  try {
    const application = await Application.findByPk(req.params.id, {
      include: [{ model: Job, as: 'job' }],
    });
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    if (application.job.postedById !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await application.update({ status: req.body.status, notes: req.body.notes });
    res.json({ success: true, application });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { applyForJob, getMyApplications, getJobApplications, updateApplicationStatus };

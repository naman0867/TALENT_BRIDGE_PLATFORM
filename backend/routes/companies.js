const express = require('express');
const router = express.Router();
const { createCompany, getCompanies, getCompany, updateCompany } = require('../controllers/companyController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getCompanies);
router.get('/:id', getCompany);
router.post('/', protect, authorize('employer', 'admin'), createCompany);
router.put('/:id', protect, authorize('employer', 'admin'), updateCompany);

module.exports = router;

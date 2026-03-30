const jwt = require('jsonwebtoken');
const { User, Company } = require('../models');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'your_jwt_secret_key_here', { expiresIn: '7d' });

// @POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ success: false, message: 'Email already registered' });

    const user = await User.create({ name, email, password, role: role || 'jobseeker' });

    const { password: _, ...userData } = user.toJSON();
    res.status(201).json({
      success: true,
      token: generateToken(user.id),
      user: userData,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account deactivated' });
    }

    const { password: _, ...userData } = user.toJSON();

    // If employer, include company
    let company = null;
    if (user.role === 'employer') {
      company = await Company.findOne({ where: { ownerId: user.id } });
    }

    res.json({
      success: true,
      token: generateToken(user.id),
      user: userData,
      company,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });
    let company = null;
    if (user.role === 'employer') {
      company = await Company.findOne({ where: { ownerId: user.id } });
    }
    res.json({ success: true, user, company });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/auth/profile
const updateProfile = async (req, res) => {
  try {
    const { name, phone, location, bio, skills } = req.body;
    const user = await User.findByPk(req.user.id);
    await user.update({ name, phone, location, bio, skills });
    const { password: _, ...userData } = user.toJSON();
    res.json({ success: true, user: userData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { register, login, getMe, updateProfile };

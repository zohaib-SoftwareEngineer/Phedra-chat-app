const authService = require('../services/authService');
const { AuthReason } = require('../constants');

async function register(req, res, next) {
  try {
    const result = await authService.register({
      name: req.body.name,
      username: req.body.username,
      email: req.body.email,
      phone: req.body.phone,
      password: req.body.password,
    });
    if (!result.success) {
      const message = result.reason === AuthReason.USER_EXISTS ? 'Email or username already in use' : result.reason;
      return res.status(409).json({ error: message });
    }
    return res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    if (!result.success) return res.status(401).json({ error: 'Invalid email or password' });
    return res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };

/**
 * User data access. All user persistence goes through this module (Single Responsibility).
 */
const User = require('../models/User');
const { digitsOnly, canonicalDigits, phoneVariants } = require('../utils/phoneUtils');

/** @param {object} data */
async function create(data) {
  return User.create(data);
}

/** @param {string} email */
async function findByEmail(email) {
  return User.findOne({ email }).select('+passwordHash');
}

/** @param {string} username */
async function findByUsername(username) {
  return User.findOne({ username });
}

/**
 * Find user by phone using multiple strategies (variants, regex, scan). Uses shared phoneUtils.
 * @param {string|number|null|undefined} phone
 * @returns {Promise<object|null>}
 */
async function findByPhone(phone) {
  const raw = phone != null ? String(phone).trim() : '';
  if (!raw) return null;

  const digitsFromInput = digitsOnly(phone);
  const canonicalStr =
    digitsFromInput.length === 10
      ? '0' + digitsFromInput
      : digitsFromInput.length === 11 && digitsFromInput[0] === '0'
        ? digitsFromInput
        : digitsFromInput;

  let user = await User.findOne({ phone: raw }).lean();
  if (user) return user;
  user = await User.findOne({ phone: canonicalStr }).lean();
  if (user) return user;

  const variants = phoneVariants(phone);
  user = await User.findOne({ phone: { $in: variants } }).lean();
  if (user) return user;

  const numericVariants = variants
    .filter((v) => /^\d+$/.test(v) && v.length <= 15)
    .map((v) => parseInt(v, 10))
    .filter((n) => !Number.isNaN(n));
  if (numericVariants.length) {
    user = await User.findOne({ phone: { $in: numericVariants } }).lean();
    if (user) return user;
  }

  const digits = digitsOnly(phone);
  if (digits.length >= 10) {
    const core = digits.replace(/^0+/, '') || digits;
    const regex = new RegExp(`^0?${core.slice(-10)}$`);
    user = await User.findOne({ phone: regex }).lean();
  }
  if (user) return user;

  const wantDigits = canonicalDigits(phone);
  if (wantDigits.length < 10) return null;
  const allWithPhone = await User.find({ phone: { $exists: true } })
    .select('phone name username displayName email role')
    .lean();
  return allWithPhone.find((u) => {
    const p = u.phone;
    if (p == null || p === '') return false;
    return canonicalDigits(p) === wantDigits;
  }) || null;
}

/**
 * Raw collection lookup when Mongoose query may miss (e.g. type mismatch). Use as fallback.
 * @param {string|number|null|undefined} phone
 * @returns {Promise<object|null>}
 */
async function findByPhoneDirect(phone) {
  if (phone == null || String(phone).trim() === '') return null;
  const digits = digitsOnly(phone);
  if (digits.length < 10) return null;
  const core10 = digits.slice(-10);
  const queries = [
    { phone: String(phone).trim() },
    { phone: digits.length === 11 && digits[0] === '0' ? digits : '0' + core10 },
    { phone: '0' + core10 },
    { phone: parseInt(core10, 10) },
    { phone: parseInt(digits, 10) },
  ];
  let raw = await User.collection.findOne({ $or: queries });
  if (!raw && core10.length === 10) {
    const regex = new RegExp('^0?' + core10.replace(/^0+/, '') + '$');
    raw = await User.collection.findOne({ phone: regex });
  }
  if (!raw) return null;
  return User.findById(raw._id).lean();
}

/** @param {string} id @param {boolean} [includePassword=false] */
async function findById(id, includePassword = false) {
  const query = User.findById(id);
  if (includePassword) query.select('+passwordHash');
  return query.exec();
}

/** @param {string[]} ids */
async function findByIds(ids) {
  return User.find({ _id: { $in: ids } }).select('-passwordHash');
}

/** @param {string} userId @param {string} friendId */
async function addFriend(userId, friendId) {
  return User.findByIdAndUpdate(
    userId,
    { $addToSet: { friendIds: friendId } },
    { new: true }
  ).select('-passwordHash');
}

/** @param {string} id @param {object} update */
async function updateById(id, update) {
  return User.findByIdAndUpdate(id, update, { new: true }).select('-passwordHash');
}

module.exports = {
  create,
  findByEmail,
  findByUsername,
  findByPhone,
  findByPhoneDirect,
  findById,
  findByIds,
  addFriend,
  updateById,
};

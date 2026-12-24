import { User } from '../models/index.js';
import { signToken } from '../middleware/auth.js';
import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../utils/constants.js';

const authResponse = (user) => ({ token: signToken(user), user: user.toJSON() });

/** Public self-registration always creates an employee account. */
export async function register(req, res) {
  const { name, email, password, department } = req.valid.body;
  if (await User.exists({ email })) {
    throw ApiError.conflict('An account with this email already exists.', [
      { field: 'email', message: 'Email is already registered' },
    ]);
  }
  const user = await User.create({
    name,
    email,
    department,
    role: ROLES.EMPLOYEE,
    passwordHash: await User.hashPassword(password),
  });
  res.status(201).json(authResponse(user));
}

export async function login(req, res) {
  const { email, password } = req.valid.body;
  const user = await User.findOne({ email }).select('+passwordHash');
  // Same message for unknown email and wrong password: no account enumeration.
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password.');
  }
  if (!user.isActive) {
    throw ApiError.forbidden('This account has been deactivated. Please contact an administrator.');
  }
  res.json(authResponse(user));
}

export function me(req, res) {
  res.json({ user: req.user.toJSON() });
}

export async function updateMe(req, res) {
  const data = { ...req.valid.body };
  if (data.isAvailable !== undefined && req.user.role !== ROLES.AGENT) {
    throw ApiError.badRequest('Availability applies to support agents only.');
  }
  Object.assign(req.user, data);
  await req.user.save();
  res.json({ user: req.user.toJSON() });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.valid.body;
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await user.comparePassword(currentPassword))) {
    throw ApiError.badRequest('Current password is incorrect.', [
      { field: 'currentPassword', message: 'Current password is incorrect' },
    ]);
  }
  user.passwordHash = await User.hashPassword(newPassword);
  await user.save();
  res.json({ message: 'Password updated successfully.' });
}

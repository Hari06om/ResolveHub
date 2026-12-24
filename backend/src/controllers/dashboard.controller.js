import { dashboardFor } from '../services/dashboard.service.js';
import { ApiError } from '../utils/ApiError.js';

export async function getDashboard(req, res) {
  // The requested role must match the signed-in user's role.
  if (req.valid.params.role !== req.user.role) {
    throw ApiError.forbidden('You can only view your own role dashboard.');
  }
  res.json(await dashboardFor(req.user));
}

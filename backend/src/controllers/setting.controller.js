import { Setting } from '../models/index.js';

export async function getSettings(_req, res) {
  res.json({ settings: await Setting.getGlobal() });
}

export async function updateSettings(req, res) {
  const settings = await Setting.getGlobal();
  const { sla, autoAssign } = req.valid.body;
  if (sla) settings.sla = sla;
  if (autoAssign !== undefined) settings.autoAssign = autoAssign;
  await settings.save();
  res.json({ settings });
}

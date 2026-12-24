import { buildReport } from '../services/report.service.js';
import { slaMonitor } from '../services/slaMonitor.service.js';

export async function getReport(req, res) {
  res.json(await buildReport(req.valid.query));
}

export async function getSlaMonitor(req, res) {
  res.json(await slaMonitor(req.valid.query));
}

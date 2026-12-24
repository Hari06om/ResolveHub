import * as userService from '../services/user.service.js';

export async function listUsers(req, res) {
  res.json(await userService.listUsers(req.valid.query));
}

export async function createUser(req, res) {
  res.status(201).json({ user: await userService.createUser(req.valid.body) });
}

export async function updateUser(req, res) {
  const user = await userService.updateUser({ id: req.valid.params.id, actor: req.user, data: req.valid.body });
  res.json({ user });
}

export async function listAgents(_req, res) {
  res.json({ items: await userService.listAgents() });
}

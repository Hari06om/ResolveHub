import { Category, Ticket } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../utils/constants.js';

export async function listCategories(req, res) {
  const includeInactive = req.user.role === ROLES.ADMIN && req.valid.query.includeInactive;
  const filter = includeInactive ? {} : { isActive: true };
  const categories = await Category.find(filter).collation({ locale: 'en' }).sort({ name: 1 }).lean();

  if (req.user.role === ROLES.ADMIN) {
    const counts = await Ticket.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
    const map = new Map(counts.map((c) => [String(c._id), c.count]));
    for (const category of categories) category.ticketCount = map.get(String(category._id)) ?? 0;
  }
  res.json({ items: categories });
}

export async function createCategory(req, res) {
  const category = await Category.create(req.valid.body);
  res.status(201).json({ category });
}

export async function updateCategory(req, res) {
  const category = await Category.findById(req.valid.params.id);
  if (!category) throw ApiError.notFound('Category not found');
  Object.assign(category, req.valid.body);
  await category.save();
  res.json({ category });
}

import Service from "../models/Service.js";

const SORTS = {
  newest: "-createdAt",
  price_asc: "price",
  price_desc: "-price",
};

export async function listServices(req, res) {
  const { search, category, sort } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 9, 1), 50);
  const filter = { isActive: true };
  if (search) {
    const safe = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.title = { $regex: safe, $options: "i" };
  }
  if (category) filter.category = String(category);

  const [items, total] = await Promise.all([
    Service.find(filter)
      .populate("mentor", "name")
      .sort(SORTS[sort] || SORTS.newest)
      .skip((page - 1) * limit)
      .limit(limit),
    Service.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) });
}

export async function getService(req, res) {
  const service = await Service.findById(req.params.id).populate(
    "mentor",
    "name",
  );
  if (!service) return res.status(404).json({ message: "Not found" });
  res.json(service);
}

export async function myServices(req, res) {
  res.json(await Service.find({ mentor: req.user._id }).sort("-createdAt"));
}

export async function createService(req, res) {
  res
    .status(201)
    .json(await Service.create({ ...req.body, mentor: req.user._id }));
}

async function findOwned(req, res) {
  const service = await Service.findById(req.params.id);
  if (!service) res.status(404).json({ message: "Not found" });
  else if (req.user.role !== "admin" && !service.mentor.equals(req.user._id))
    res.status(403).json({ message: "Not your service" });
  else return service;
}

export async function updateService(req, res) {
  const service = await findOwned(req, res);
  if (!service) return;
  Object.assign(service, req.body);
  res.json(await service.save());
}

export async function deleteService(req, res) {
  const service = await findOwned(req, res);
  if (!service) return;
  await service.deleteOne();
  res.json({ ok: true });
}

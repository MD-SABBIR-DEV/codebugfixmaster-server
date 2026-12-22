export default function errorHandler(err, req, res, next) {
  console.error(err);
if (err.name === "CastError") return res.status(400).json({ message: "Invalid id" });
if (err.code === 11000) return res.status(409).json({ message: "Already exists" });
  const status = err.status || 500;
  res.status(status).json({
    message: status === 500 ? "Server error" : err.message,
  });
}

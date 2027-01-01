function requireVideo(req, res, next) {
  if (!req.file || !Buffer.isBuffer(req.file.buffer) || req.file.buffer.length === 0) {
    return res.status(400).json({ message: "Upload a non-empty video file." });
  }
  next();
}
module.exports = requireVideo;

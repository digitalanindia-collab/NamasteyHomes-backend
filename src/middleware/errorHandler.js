export function notFound(req, res) {
  res.status(404).json({ success: false, message: "Route not found" });
}

export function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON" });
  }

  if (err.name === "MulterError") {
    let message = err.message;

    if (err.code === "LIMIT_FILE_SIZE") {
      message = "Image is too large (categories: 2 MB, property photos: 5 MB)";
    }
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      message = "You can upload up to 10 images at a time";
    }

    return res.status(400).json({ success: false, message });
  }

  const status = err.statusCode || 500;

  if (status === 500) {
    console.error(err);
  }

  res.status(status).json({
    success: false,
    message: status === 500 ? "Something went wrong" : err.message,
  });
}

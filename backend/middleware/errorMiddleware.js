export const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
};

export const errorHandler = (err, req, res, next) => {
  console.error(err.message);

  const status = Number(err.status || err.code);

  if (status === 429) {
    return res.status(429).json({
      success: false,
      message: "AI usage limit reached. Please try again later.",
    });
  }

  if (status === 503) {
    return res.status(503).json({
      success: false,
      message: "AI service is temporarily unavailable.",
    });
  }

  if (status === 400 && err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request.",
    });
  }

  res.status(500).json({
    success: false,
    message: "Unable to process your request.",
  });
};
import aj from "../config/arcjet.js";

const arcjetMiddleware = async (req, res, next) => {
  try {
    const decision = await aj.protect(req, { requested: 1 });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return res
          .status(429)
          .json({ message: "Rate limit exceeded, try again later." });
      }

      if(decision.reason.isBot()) {
        return res
          .status(403)
          .json({ message: "Access denied, bot traffic is not allowed." });
      }

      return res.status(403).json({ message: "Forbidden" });
    }

    return next();
  } catch (error) {
    console.error("Arcjet error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
export default arcjetMiddleware;

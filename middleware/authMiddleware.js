// middleware/authMiddleware.js
// ---------------------------------------------
// Protected routes-ku (upload, chat, document list) request oda
// Authorization header la JWT token check pannum middleware.
// ---------------------------------------------

const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No Token . Login pannunga." });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // decoded payload la irundhu userId-ah request object-la vachikkurom
    req.userId = decoded.id;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Token invalid or expired." });
  }
};

module.exports = protect;

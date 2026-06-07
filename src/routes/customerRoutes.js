const { getCustomers } = require("../controllers/customerController");
const { methodNotAllowed, notFound } = require("../utils/errorHandler");

function customerRoutes(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/api/customers") {
    if (req.method === "GET") {
      return getCustomers(req, res);
    }
    return methodNotAllowed(res);
  }
  return notFound(res);
}

module.exports = customerRoutes;

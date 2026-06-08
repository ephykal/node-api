const {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
} = require("../controllers/customerController");

const { methodNotAllowed, notFound } = require("../utils/errorHandler");

function customerRoutes(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathParts = url.pathname.split("/");

  if (url.pathname === "/api/customers") {
    if (req.method === "GET") {
      return getCustomers(req, res);
    }

    if (req.method === "POST") {
      return createCustomer(req, res);
    }

    return methodNotAllowed(res);
  }

  if (pathParts[1] === "api" && pathParts[2] === "customers" && pathParts[3]) {
    const id = pathParts[3];

    if (req.method === "GET") {
      return getCustomerById(req, res, id);
    }

    if (req.method === "PATCH") {
      return updateCustomer(req, res, id);
    }

    return methodNotAllowed(res);
  }

  return notFound(res);
}

module.exports = customerRoutes;

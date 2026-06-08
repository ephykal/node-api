const { readDB, writeDB } = require("../utils/db");
const sendJSON = require("../utils/sendJSON");
const readBody = require("../utils/readBody");
const generateCustomerId = require("../helpers/generateCustomerId");

function getCustomers(req, res) {
  const db = readDB();

  const url = new URL(req.url, `http://${req.headers.host}`);

  const page = Number(url.searchParams.get("page")) || 1;
  const size = Number(url.searchParams.get("size")) || 5;
  const tier = url.searchParams.get("tier");
  const active = url.searchParams.get("active");
  const sortBy = url.searchParams.get("sortBy");
  const order = url.searchParams.get("order") || "asc";

  let customers = [...db.customers];

  if (tier) {
    customers = customers.filter((customer) => customer.tier === tier);
  }

  if (active) {
    customers = customers.filter(
      (customer) => customer.active === (active === "true"),
    );
  }

  if (sortBy) {
    customers.sort((a, b) => {
      if (a[sortBy] < b[sortBy]) return order === "asc" ? -1 : 1;
      if (a[sortBy] > b[sortBy]) return order === "asc" ? 1 : -1;
      return 0;
    });
  }

  const total = customers.length;
  const totalPages = Math.ceil(total / size);
  const start = (page - 1) * size;
  const paginatedCustomers = customers.slice(start, start + size);

  return sendJSON(res, 200, {
    data: paginatedCustomers,
    meta: { page, size, total, totalPages },
  });
}

function getCustomerById(req, res, id) {
  const db = readDB();

  const customer = db.customers.find((customer) => customer.id === id);

  if (!customer) {
    return sendJSON(res, 404, {
      error: "Customer not found",
    });
  }

  return sendJSON(res, 200, customer);
}

async function createCustomer(req, res) {
  const contentType = req.headers["content-type"];

  if (!contentType?.includes("application/json")) {
    return sendJSON(res, 415, {
      error: "Unsupported Media Type",
    });
  }

  const body = await readBody(req);

  const { name, email, phone, tier } = body;

  if (!name || !email || !phone || !tier) {
    return sendJSON(res, 400, {
      error: "All required fields must be provided",
    });
  }

  const validTiers = ["gold", "silver", "bronze"];

  if (!validTiers.includes(tier)) {
    return sendJSON(res, 422, {
      error: "Invalid tier",
    });
  }

  const db = readDB();

  const newCustomer = {
    id: generateCustomerId(db.customers),
    name,
    email,
    phone,
    tier,
    active: body.active ?? true,
    totalSpend: body.totalSpend ?? 0,
  };

  db.customers.push(newCustomer);

  writeDB(db);

  return sendJSON(res, 201, newCustomer);
}

async function updateCustomer(req, res, id) {
  const contentType = req.headers["content-type"];

  if (!contentType?.includes("application/json")) {
    return sendJSON(res, 415, {
      error: "Unsupported Media Type",
    });
  }

  const body = await readBody(req);

  if ("id" in body) {
    return sendJSON(res, 400, {
      error: "Customer id cannot be changed",
    });
  }

  if (body.tier) {
    const validTiers = ["gold", "silver", "bronze"];

    if (!validTiers.includes(body.tier)) {
      return sendJSON(res, 422, {
        error: "Invalid tier",
      });
    }
  }

  const db = readDB();

  const customerIndex = db.customers.findIndex(
    (customer) => customer.id === id,
  );

  if (customerIndex === -1) {
    return sendJSON(res, 404, {
      error: "Customer not found",
    });
  }

  const updatedCustomer = {
    ...db.customers[customerIndex],
    ...body,
  };

  db.customers[customerIndex] = updatedCustomer;

  writeDB(db);

  return sendJSON(res, 200, updatedCustomer);
}

module.exports = {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
};

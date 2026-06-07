const { readDB } = require("../utils/db");
const sendJSON = require("../utils/sendJSON");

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

module.exports = { getCustomers };

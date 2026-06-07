const http = require("node:http");
const sendJSON = require("./utils/sendJSON");
const customerRoutes = require("./routes/customerRoutes");

const { notFound, serverError } = require("./utils/errorHandler");

const PORT = process.env.PORT || 3001;

const server = http.createServer((req, res) => {
  try {
    if (req.url === "/" && req.method === "GET") {
      return sendJSON(res, 200, {
        message: "Customer API is running",
      });
    }
    if (req.url.startsWith("/api/customers")) {
      return customerRoutes(req, res);
    }
    return notFound(res);
  } catch (error) {
    return serverError(res, error);
  }
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

console.log("hi");

const sendJSON = require("./sendJSON");

function notFound(res) {
  return sendJSON(res, 404, {
    error: "Not Found",
  });
}

function methodNotAllowed(res) {
  return sendJSON(res, 405, {
    error: "Method Not Allowed",
  });
}

function serverError(res, error) {
  console.error(error);

  return sendJSON(res, 500, {
    error: "Internal Server Error",
  });
}

module.exports = {
  notFound,
  methodNotAllowed,
  serverError,
};

function generateCustomerId(customers) {
  const lastCustomer = customers[customers.length - 1];

  const lastNumber = Number(lastCustomer.id.slice(1));

  const nextNumber = lastNumber + 1;

  return `c${String(nextNumber).padStart(3, "0")}`;
}

module.exports = generateCustomerId;

const BASE_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5001"}/api/transactions`;

async function request(path = "", options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export const getTransactions = () => request();

export const getTransaction = (id) => request(`/${id}`);

export const addTransaction = (data) =>
  request("", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateTransaction = (id, data) =>
  request(`/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteTransaction = (id) =>
  request(`/${id}`, {
    method: "DELETE",
  });
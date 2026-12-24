import { getToken, logout } from "./auth";

const BASE_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5001"}/api/transactions`;

async function request(path = "", options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (response.status === 401) {
    logout();
    window.location.assign("/signin");
  }

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  // Tell the list and totals to reload after any change
  if (options.method) {
    window.dispatchEvent(new Event("transactions-changed"));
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
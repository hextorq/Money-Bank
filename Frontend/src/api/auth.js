const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";
const TOKEN_KEY = "money-monkey-token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const logout = () => localStorage.removeItem(TOKEN_KEY);

async function authRequest(path, body) {
  const response = await fetch(`${API_URL}/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok) {
    const details = data.errors?.map((e) => e.field).join(", ");
    throw new Error(details ? `Please check: ${details}` : data.message || "Request failed");
  }

  localStorage.setItem(TOKEN_KEY, data.token);
  return data;
}

export const signup = (data) => authRequest("signup", data);
export const login = (data) => authRequest("login", data);

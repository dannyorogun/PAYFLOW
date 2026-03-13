// api/auth.js

import api from "./axios";

export const loginUser = async (email, password) => {
  const response = await api.post("/auth/token/", {
    email,
    password,
  });
  

  localStorage.setItem("access_token", response.data.access);
  localStorage.setItem("refresh_token", response.data.refresh);

  return response.data;
};

export const registerUser = async (userData) => {
  const response = await api.post("/auth/register/", userData);
  return response.data;
};
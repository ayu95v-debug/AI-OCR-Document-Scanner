import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
});

export const scanDocument = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await API.post("/ocr", formData);

  return response.data;
};
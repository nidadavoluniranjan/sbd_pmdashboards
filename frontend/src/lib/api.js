import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API });

export const fetcher = (url) => api.get(url).then((r) => r.data);

export const downloadCsv = (entity) => {
  window.open(`${API}/export/${entity}`, "_blank");
};

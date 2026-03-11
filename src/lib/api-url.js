export const API_PREFIX = "/api";

export const apiUrl = (path) => {
  if (!path.startsWith("/")) {
    return `${API_PREFIX}/${path}`;
  }

  return `${API_PREFIX}${path}`;
};

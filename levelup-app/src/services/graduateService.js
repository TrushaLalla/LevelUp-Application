// import { apiClient } from "./apiClient.js";

/**
 * Calls to the /api/graduates endpoints.
 *
 * Example:
 *   getAll: () => apiClient.get("/graduates"),
 */

// The small fetch wrapper that talks to the API (adds JSON headers, throws ApiError on failure).
import { apiClient } from "./apiClient.js";

/**
 * Calls to the /api/graduates endpoints. Every page uses these instead of calling fetch directly.
 * Each function returns a Promise, so pages call them with "await" inside try/catch.
 */
export const graduateService = {
  // GET /api/graduates -> an array of graduates (soft-deleted ones are already filtered out by the API).
  getAll: () => apiClient.get("/graduates"),

  // GET /api/graduates/{id} -> one graduate. Throws ApiError with status 404 if it doesn't exist.
  getById: (id) => apiClient.get(`/graduates/${id}`),

  // POST /api/graduates -> the new graduate (with its generated graduateId).
  // "data" holds: firstName, lastName, emailAddress, phoneNumber, dateOfBirth ("YYYY-MM-DD").
  create: (data) => apiClient.post("/graduates", data),

  // PUT /api/graduates/{id} -> the updated graduate. Same fields as create.
  update: (id, data) => apiClient.put(`/graduates/${id}`, data),

  // DELETE /api/graduates/{id} -> nothing comes back (204). Throws ApiError with status 404 if not found.
  delete: (id) => apiClient.delete(`/graduates/${id}`),
};

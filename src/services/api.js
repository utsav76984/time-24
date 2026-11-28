/**
 * API & Network Service Layer Foundation
 * Ready for future backend / endpoint integrations.
 */

export const apiService = {
  baseUrl: import.meta.env.VITE_API_URL || '',
  
  async get(_endpoint) {
    return { status: 200, data: null };
  },

  async post(_endpoint, data) {
    return { status: 200, data };
  },
};

export default apiService;

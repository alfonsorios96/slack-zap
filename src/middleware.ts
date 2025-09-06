import type { ZObject, Bundle, Authentication } from 'zapier-platform-core';

// This function runs before every outbound request. You can have as many as you
// need. They'll need to each be registered in your index.js file.
const includeBearerToken = (request, z: ZObject, bundle: Bundle) => {
  request.headers = request.headers || {};
  request.headers.Authorization = `Bearer ${bundle.authData.access_token ?? bundle.authData.accessToken}`;
  return request;
};

export const befores = [includeBearerToken];

export const afters = [];

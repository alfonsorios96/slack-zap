import type { ZObject, Bundle, Authentication } from "zapier-platform-core";

const getAccessToken = async (z: ZObject, bundle: Bundle) => {
  const params = new URLSearchParams({
    client_id: process.env.CLIENT_ID || '',
    client_secret: process.env.CLIENT_SECRET || '',
    code: String(bundle.inputData.code),
    grant_type: "authorization_code",
    redirect_uri: String(bundle.inputData.redirect_uri),
  });

  const response = await z.request({
    url: "https://slack.com/api/oauth.v2.access",
    method: "POST",
    body: params.toString(),
    headers: { 
      "content-type": "application/x-www-form-urlencoded",
      "accept": "application/json",
    },
  });

  if (!response.data.ok) {
    throw new z.errors.Error(
      `Slack OAuth error: ${response.data.error}`,
      "AuthError",
      response.status
    );
  }

  return {
    access_token: response.data.access_token,
    refresh_token: response.data.refresh_token,
  };
};

const refreshAccessToken = async (z: ZObject, bundle: Bundle) => {
  const params = new URLSearchParams({
    client_id: process.env.CLIENT_ID || '',
    client_secret: process.env.CLIENT_SECRET || '',
    grant_type: "refresh_token",
    refresh_token: String(bundle.authData.refresh_token || ''),
  });

  const response = await z.request({
    url: "https://slack.com/api/oauth.v2.access",
    method: "POST", 
    body: params.toString(),
    headers: { 
      "content-type": "application/x-www-form-urlencoded",
      "accept": "application/json",
    },
  });

  if (!response.data.ok) {
    throw new z.errors.Error(
      `Slack OAuth refresh error: ${response.data.error}`,
      "AuthError",
      response.status
    );
  }

  return {
    access_token: response.data.access_token,
    refresh_token: response.data.refresh_token,
  };
};

const test = async (z: ZObject, bundle: Bundle) => {
  const response = await z.request({ 
    url: "https://slack.com/api/auth.test",
    headers: {
      'Authorization': `Bearer ${bundle.authData.access_token}`,
    }
  });
  
  if (!response.data.ok) {
    throw new z.errors.Error(
      `Slack auth test failed: ${response.data.error}`,
      "AuthTestError",
      response.status
    );
  }
  
  return response.data;
};

export default {
  type: "oauth2",
  oauth2Config: {
    authorizeUrl: {
      url: "https://slack.com/oauth/v2/authorize",
      params: {
        scope: "channels:read groups:read chat:write chat:write.public users:read team:read",
      },
    },
    getAccessToken,
    refreshAccessToken,
    autoRefresh: true,
  },
  fields: [],
  test,
  connectionLabel: "{{json.team}} ({{json.user}})",
} satisfies Authentication;

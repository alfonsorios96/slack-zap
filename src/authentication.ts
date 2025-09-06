import type { ZObject, Bundle, Authentication } from "zapier-platform-core";

const getAccessToken = async (z: ZObject, bundle: Bundle) => {
  const response = await z.request({
    url: "https://slack.com/api/oauth.v2.access",
    method: "POST",
    body: {
      client_id: process.env.CLIENT_ID,
      client_secret: process.env.CLIENT_SECRET,
      code: bundle.inputData.code, // Zapier inyecta este code automáticamente
      grant_type: "authorization_code",
      redirect_uri: bundle.inputData.redirect_uri, // también lo maneja Zapier, pero puedes dejarlo explícito
    },
    headers: { "content-type": "application/x-www-form-urlencoded" },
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
  const response = await z.request({
    url: "https://slack.com/api/oauth.v2.access",
    method: "POST",
    body: {
      client_id: process.env.CLIENT_ID,
      client_secret: process.env.CLIENT_SECRET,
      grant_type: "refresh_token",
      refresh_token: bundle.authData.refresh_token,
    },
    headers: { "content-type": "application/x-www-form-urlencoded" },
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

const test = (z: ZObject) =>
  z.request({ url: "https://slack.com/api/auth.test" }).then((resp) => resp.data);

export default {
  type: "oauth2",
  oauth2Config: {
    authorizeUrl: {
      url: "https://slack.com/oauth/v2/authorize",
      params: {
        scope: "chat:write channels:read groups:read",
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

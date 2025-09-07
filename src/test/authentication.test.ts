import { describe, expect, it, beforeAll } from 'vitest';
import zapier from 'zapier-platform-core';

import App from '../index.js';
const appTester = zapier.createAppTester(App);

// Mock environment variables for testing
process.env.CLIENT_ID = process.env.CLIENT_ID || 'mock_client_id';
process.env.CLIENT_SECRET = process.env.CLIENT_SECRET || 'mock_client_secret';

describe('Slack OAuth2 Authentication Configuration', () => {
  beforeAll(() => {
    // Ensure environment variables are set
    if (!(process.env.CLIENT_ID && process.env.CLIENT_SECRET)) {
      throw new Error(
        `Before running the tests, make sure CLIENT_ID and CLIENT_SECRET are available in the environment.`,
      );
    }
  });

  describe('Authentication Configuration', () => {
    it('has correct authentication type', () => {
      expect(App.authentication.type).toBe('oauth2');
    });

    it('has OAuth2 configuration', () => {
      expect(App.authentication.oauth2Config).toBeDefined();
      expect(App.authentication.oauth2Config.authorizeUrl).toBeDefined();
      expect(App.authentication.oauth2Config.getAccessToken).toBeDefined();
      expect(App.authentication.oauth2Config.refreshAccessToken).toBeDefined();
      expect(App.authentication.oauth2Config.autoRefresh).toBe(true);
    });

    it('has correct Slack OAuth authorize URL', () => {
      const config = App.authentication.oauth2Config.authorizeUrl;
      expect(config.url).toBe('https://slack.com/oauth/v2/authorize');
      expect(config.params).toBeDefined();
      expect(config.params.scope).toBe('channels:read chat:write groups:read team:read users:read');
    });

    it('has authentication test function', () => {
      expect(App.authentication.test).toBeDefined();
      expect(typeof App.authentication.test).toBe('function');
    });

    it('has connection label template', () => {
      expect(App.authentication.connectionLabel).toBeDefined();
      expect(App.authentication.connectionLabel).toBe('{{json.team}} ({{json.user}})');
    });

    it('has empty fields array (OAuth uses dynamic fields)', () => {
      expect(App.authentication.fields).toBeDefined();
      expect(Array.isArray(App.authentication.fields)).toBe(true);
      expect(App.authentication.fields).toHaveLength(0);
    });
  });

  describe('OAuth Functions Structure', () => {
    it('getAccessToken function has correct signature', () => {
      const getAccessToken = App.authentication.oauth2Config.getAccessToken;
      expect(typeof getAccessToken).toBe('function');
      expect(getAccessToken.length).toBe(2); // z, bundle parameters
    });

    it('refreshAccessToken function has correct signature', () => {
      const refreshAccessToken = App.authentication.oauth2Config.refreshAccessToken;
      expect(typeof refreshAccessToken).toBe('function');
      expect(refreshAccessToken.length).toBe(2); // z, bundle parameters
    });

    it('test function has correct signature', () => {
      const test = App.authentication.test;
      expect(typeof test).toBe('function');
      expect(test.length).toBe(2); // z, bundle parameters
    });
  });

  describe('Authentication Error Handling', () => {
    it('getAccessToken throws error for missing CLIENT_ID', async () => {
      const bundle = {
        inputData: {
          code: 'test_code',
          redirect_uri: 'https://example.com',
        },
        environment: {},
      };

      // Temporarily clear environment variables
      const originalClientId = process.env.CLIENT_ID;
      delete process.env.CLIENT_ID;

      try {
        await expect(
          appTester(App.authentication.oauth2Config.getAccessToken, bundle)
        ).rejects.toThrow('CLIENT_ID or CLIENT_SECRET environment variables are not set');
      } finally {
        // Restore environment variable
        process.env.CLIENT_ID = originalClientId;
      }
    });

    it('getAccessToken throws error for missing authorization code', async () => {
      const bundle = {
        inputData: {
          redirect_uri: 'https://example.com',
        },
        environment: {
          CLIENT_ID: 'test_client_id',
          CLIENT_SECRET: 'test_client_secret',
        },
      };

      await expect(
        appTester(App.authentication.oauth2Config.getAccessToken, bundle)
      ).rejects.toThrow('Authorization code is missing from OAuth flow');
    });
  });

  describe('Request Structure Validation', () => {
    it('creates proper OAuth token request structure', async () => {
      // We can't easily mock the actual HTTP request, but we can test that the function
      // is structured correctly and handles the basic validation
      const getAccessToken = App.authentication.oauth2Config.getAccessToken;
      
      const bundle = {
        inputData: {
          code: 'valid_code',
          redirect_uri: 'https://zapier.com/dashboard/auth/oauth/return/App123CLIAPI/',
        },
        environment: {
          CLIENT_ID: 'test_client_id',
          CLIENT_SECRET: 'test_client_secret',
        },
      };

      // This test validates that the function doesn't throw on basic validation
      // The actual HTTP call will fail in testing, but validation should pass
      try {
        await appTester(getAccessToken, bundle);
      } catch (error) {
        // Expected to fail due to network request, but should not fail on validation
        expect(error.message).not.toMatch(/CLIENT_ID.*not set/);
        expect(error.message).not.toMatch(/Authorization code is missing/);
      }
    });
  });
});

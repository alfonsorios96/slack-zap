import { describe, expect, it, beforeAll } from 'vitest';
import zapier from 'zapier-platform-core';

import App from '../index.js';

const appTester = zapier.createAppTester(App);
zapier.tools.env.inject();

describe('Slack Integration Tests', () => {
  beforeAll(() => {
    // Ensure environment variables are available
    process.env.CLIENT_ID = process.env.CLIENT_ID || 'test_client_id';
    process.env.CLIENT_SECRET = process.env.CLIENT_SECRET || 'test_client_secret';
  });

  describe('App Configuration', () => {
    it('has correct app structure', () => {
      expect(App).toBeDefined();
      expect(App.version).toBeDefined();
      expect(App.platformVersion).toBeDefined();
    });

    it('has OAuth2 authentication configured', () => {
      expect(App.authentication).toBeDefined();
      expect(App.authentication.type).toBe('oauth2');
      expect(App.authentication.oauth2Config).toBeDefined();
      expect(App.authentication.oauth2Config.authorizeUrl).toBeDefined();
      expect(App.authentication.oauth2Config.getAccessToken).toBeDefined();
      expect(App.authentication.oauth2Config.refreshAccessToken).toBeDefined();
    });

    it('has correct OAuth scopes configured', () => {
      expect(App.authentication.oauth2Config.authorizeUrl.url).toBe('https://slack.com/oauth/v2/authorize');
      expect(App.authentication.oauth2Config.authorizeUrl.params.scope).toBe('channels:read chat:write groups:read team:read users:read');
    });

    it('has authentication test function', () => {
      expect(App.authentication.test).toBeDefined();
      expect(typeof App.authentication.test).toBe('function');
    });
  });

  describe('Resources', () => {
    it('has channels resource configured', () => {
      expect(App.resources).toBeDefined();
      expect(App.resources.channels).toBeDefined();
    });

    it('channels resource has required operations', () => {
      const channels = App.resources.channels;
      expect(channels.list).toBeDefined();
      expect(channels.search).toBeDefined();
      expect(channels.create).toBeDefined();
      expect(channels.sample).toBeDefined();
      expect(channels.outputFields).toBeDefined();
    });

    it('channels list operation has correct structure', () => {
      const listOp = App.resources.channels.list;
      expect(listOp.display).toBeDefined();
      expect(listOp.display.label).toBe('New Channels');
      expect(listOp.operation).toBeDefined();
      expect(listOp.operation.perform).toBeDefined();
      expect(typeof listOp.operation.perform).toBe('function');
    });

    it('channels search operation has correct structure', () => {
      const searchOp = App.resources.channels.search;
      expect(searchOp.display).toBeDefined();
      expect(searchOp.display.label).toBe('Find Channels');
      expect(searchOp.operation).toBeDefined();
      expect(searchOp.operation.perform).toBeDefined();
      expect(searchOp.operation.inputFields).toBeDefined();
      expect(searchOp.operation.inputFields).toHaveLength(1);
      expect(searchOp.operation.inputFields[0].key).toBe('name');
    });

    it('channels create operation has correct structure', () => {
      const createOp = App.resources.channels.create;
      expect(createOp.display).toBeDefined();
      expect(createOp.display.label).toBe('Create Channels');
      expect(createOp.operation).toBeDefined();
      expect(createOp.operation.perform).toBeDefined();
      expect(createOp.operation.inputFields).toBeDefined();
      expect(createOp.operation.inputFields).toHaveLength(2);
      expect(createOp.operation.inputFields[0].key).toBe('name');
      expect(createOp.operation.inputFields[1].key).toBe('is_private');
    });
  });

  describe('Triggers', () => {
    it('has triggers object defined (empty for this app)', () => {
      expect(App.triggers).toBeDefined();
      expect(typeof App.triggers).toBe('object');
      expect(Object.keys(App.triggers)).toHaveLength(0);
    });
  });

  describe('Creates', () => {
    it('has creates configured', () => {
      expect(App.creates).toBeDefined();
      expect(App.creates.publish).toBeDefined();
    });

    it('publish create has correct structure', () => {
      const publish = App.creates.publish;
      expect(publish.key).toBe('publish');
      expect(publish.noun).toBe('Message');
      expect(publish.display).toBeDefined();
      expect(publish.display.label).toBe('Send Message to Slack');
      expect(publish.operation).toBeDefined();
      expect(publish.operation.perform).toBeDefined();
      expect(publish.operation.inputFields).toBeDefined();
    });

    it('publish input fields are correctly configured', () => {
      const inputFields = App.creates.publish.operation.inputFields;
      expect(inputFields).toHaveLength(2);
      
      const channelField = inputFields[0];
      expect(channelField.key).toBe('channel');
      expect(channelField.required).toBe(true);
      expect(channelField.dynamic).toBe('channels.id.name');
      
      const textField = inputFields[1];
      expect(textField.key).toBe('text');
      expect(textField.required).toBe(true);
      expect(textField.type).toBe('text');
    });

    it('only has publish create (no channels create)', () => {
      const createKeys = Object.keys(App.creates);
      expect(createKeys).toEqual(['publish']);
      expect(App.creates.channelsCreate).toBeUndefined();
    });
  });

  describe('Output Fields', () => {
    it('channels resource has proper output fields', () => {
      const outputFields = App.resources.channels.outputFields;
      expect(outputFields).toBeDefined();
      expect(Array.isArray(outputFields)).toBe(true);
      expect(outputFields.length).toBeGreaterThan(0);
      
      const expectedFields = ['id', 'name', 'is_private', 'created', 'creator'];
      expectedFields.forEach(fieldKey => {
        const field = outputFields.find(f => f.key === fieldKey);
        expect(field).toBeDefined();
        expect(field.label).toBeDefined();
      });
    });

    it('publish action has proper output fields', () => {
      const outputFields = App.creates.publish.operation.outputFields;
      expect(outputFields).toBeDefined();
      expect(Array.isArray(outputFields)).toBe(true);
      
      const expectedFields = ['ok', 'channel', 'message.text'];
      expectedFields.forEach(fieldKey => {
        const field = outputFields.find(f => f.key === fieldKey);
        expect(field).toBeDefined();
      });
    });
  });

  describe('Sample Data', () => {
    it('channels resource has valid sample', () => {
      const sample = App.resources.channels.sample;
      expect(sample).toBeDefined();
      expect(sample.id).toBeDefined();
      expect(sample.name).toBeDefined();
      expect(typeof sample.is_private).toBe('boolean');
      expect(typeof sample.created).toBe('number');
    });

    it('publish action has valid sample', () => {
      const sample = App.creates.publish.operation.sample;
      expect(sample).toBeDefined();
      expect(sample.ok).toBe(true);
      expect(sample.channel).toBeDefined();
      expect(sample.message).toBeDefined();
      expect(sample.message.text).toBeDefined();
    });
  });

  describe('Middleware', () => {
    it('has beforeRequest middleware configured', () => {
      expect(App.beforeRequest).toBeDefined();
      expect(Array.isArray(App.beforeRequest)).toBe(true);
      expect(App.beforeRequest.length).toBeGreaterThan(0);
    });

    it('has afterResponse middleware configured', () => {
      expect(App.afterResponse).toBeDefined();
      expect(Array.isArray(App.afterResponse)).toBe(true);
    });
  });
});

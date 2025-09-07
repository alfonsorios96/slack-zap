import { describe, expect, it } from 'vitest';
import zapier from 'zapier-platform-core';

import App from '../../index.js';

const appTester = zapier.createAppTester(App);
zapier.tools.env.inject();

describe('Slack Message Publishing Configuration', () => {
  describe('Create Structure', () => {
    it('has publish create defined', () => {
      expect(App.creates).toBeDefined();
      expect(App.creates.publish).toBeDefined();
    });

    it('has correct create key and noun', () => {
      const publish = App.creates.publish;
      expect(publish.key).toBe('publish');
      expect(publish.noun).toBe('Message');
    });

    it('has correct display information', () => {
      const publish = App.creates.publish;
      expect(publish.display).toBeDefined();
      expect(publish.display.label).toBe('Send Message to Slack');
      expect(publish.display.description).toBe('Send a message to a selected Slack channel.');
    });

    it('has operation defined', () => {
      const publish = App.creates.publish;
      expect(publish.operation).toBeDefined();
      expect(publish.operation.perform).toBeDefined();
      expect(typeof publish.operation.perform).toBe('function');
    });
  });

  describe('Input Fields', () => {
    it('has correct number of input fields', () => {
      const inputFields = App.creates.publish.operation.inputFields;
      expect(inputFields).toBeDefined();
      expect(Array.isArray(inputFields)).toBe(true);
      expect(inputFields).toHaveLength(2);
    });

    it('has channel field with correct configuration', () => {
      const inputFields = App.creates.publish.operation.inputFields;
      const channelField = inputFields.find(field => field.key === 'channel');
      
      expect(channelField).toBeDefined();
      expect(channelField.key).toBe('channel');
      expect(channelField.label).toBe('Channel');
      expect(channelField.required).toBe(true);
      expect(channelField.helpText).toBe('Select the Slack channel to send the message to.');
      expect(channelField.dynamic).toBe('channels.id.name');
    });

    it('has text field with correct configuration', () => {
      const inputFields = App.creates.publish.operation.inputFields;
      const textField = inputFields.find(field => field.key === 'text');
      
      expect(textField).toBeDefined();
      expect(textField.key).toBe('text');
      expect(textField.label).toBe('Message Text');
      expect(textField.type).toBe('text');
      expect(textField.required).toBe(true);
      expect(textField.helpText).toBe('The message text to send to the channel.');
    });
  });

  describe('Operation Configuration', () => {
    it('has perform function with correct signature', () => {
      const perform = App.creates.publish.operation.perform;
      expect(typeof perform).toBe('function');
      expect(perform.length).toBe(2); // z, bundle parameters
    });

    it('has sample data defined', () => {
      const sample = App.creates.publish.operation.sample;
      expect(sample).toBeDefined();
      expect(sample.ok).toBe(true);
      expect(sample.channel).toBeDefined();
      expect(sample.message).toBeDefined();
      expect(sample.message.text).toBeDefined();
    });

    it('sample has correct structure', () => {
      const sample = App.creates.publish.operation.sample;
      expect(sample.ok).toBe(true);
      expect(sample.channel).toBe('C1234567890');
      expect(sample.message.text).toBe('Hello from Zapier!');
      expect(sample.message.user).toBe('U1234567890');
      expect(sample.message.ts).toBe('1723555123.000001');
    });

    it('has output fields defined', () => {
      const outputFields = App.creates.publish.operation.outputFields;
      expect(outputFields).toBeDefined();
      expect(Array.isArray(outputFields)).toBe(true);
      expect(outputFields.length).toBeGreaterThan(0);
    });

    it('output fields have correct structure', () => {
      const outputFields = App.creates.publish.operation.outputFields;
      const expectedFields = ['ok', 'channel', 'message.text'];
      
      expectedFields.forEach(expectedKey => {
        const field = outputFields.find(f => f.key === expectedKey);
        expect(field).toBeDefined();
        expect(field.label).toBeDefined();
        expect(field.type).toBeDefined();
      });
    });
  });

  describe('Sample Data Validation', () => {
    it('sample has all required Slack response fields', () => {
      const sample = App.creates.publish.operation.sample;
      const requiredFields = ['ok', 'channel', 'message'];
      
      requiredFields.forEach(field => {
        expect(sample).toHaveProperty(field);
      });
    });

    it('sample message has user profile data', () => {
      const sample = App.creates.publish.operation.sample;
      expect(sample.message.user_profile).toBeDefined();
      expect(sample.message.user_profile.real_name).toBe('Example User');
      expect(sample.message.user_profile.display_name).toBe('Example User');
      expect(sample.message.user_profile.name).toBe('example.user');
    });

    it('sample has realistic Slack IDs format', () => {
      const sample = App.creates.publish.operation.sample;
      // Slack IDs typically start with specific letters
      expect(sample.channel).toMatch(/^C/); // Channel IDs start with C
      expect(sample.message.user).toMatch(/^U/); // User IDs start with U
      expect(sample.message.team).toMatch(/^T/); // Team IDs start with T
    });
  });

  describe('Field Validation', () => {
    it('channel field uses dynamic dropdown correctly', () => {
      const inputFields = App.creates.publish.operation.inputFields;
      const channelField = inputFields.find(field => field.key === 'channel');
      
      // Dynamic dropdown should reference the channels resource
      expect(channelField.dynamic).toBe('channels.id.name');
    });

    it('all required fields are marked as required', () => {
      const inputFields = App.creates.publish.operation.inputFields;
      const requiredFields = inputFields.filter(field => field.required);
      
      expect(requiredFields).toHaveLength(2);
      expect(requiredFields.map(f => f.key)).toContain('channel');
      expect(requiredFields.map(f => f.key)).toContain('text');
    });

    it('text field has correct type', () => {
      const inputFields = App.creates.publish.operation.inputFields;
      const textField = inputFields.find(field => field.key === 'text');
      
      expect(textField.type).toBe('text');
    });
  });

  describe('Output Field Validation', () => {
    it('output fields match sample data structure', () => {
      const sample = App.creates.publish.operation.sample;
      const outputFields = App.creates.publish.operation.outputFields;
      
      // Verify that sample data has the fields described in outputFields
      outputFields.forEach(field => {
        if (field.key.includes('.')) {
          // Nested field like 'message.text'
          const [parent, child] = field.key.split('.');
          expect(sample[parent]).toBeDefined();
          expect(sample[parent][child]).toBeDefined();
        } else {
          // Top-level field like 'ok', 'channel'
          expect(sample).toHaveProperty(field.key);
        }
      });
    });

    it('has boolean type for ok field', () => {
      const outputFields = App.creates.publish.operation.outputFields;
      const okField = outputFields.find(f => f.key === 'ok');
      
      expect(okField).toBeDefined();
      expect(okField.type).toBe('boolean');
    });

    it('has string type for channel and message fields', () => {
      const outputFields = App.creates.publish.operation.outputFields;
      const channelField = outputFields.find(f => f.key === 'channel');
      const messageField = outputFields.find(f => f.key === 'message.text');
      
      expect(channelField).toBeDefined();
      expect(channelField.type).toBe('string');
      expect(messageField).toBeDefined();
      expect(messageField.type).toBe('string');
    });
  });
});

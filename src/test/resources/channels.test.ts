import { describe, expect, it } from 'vitest';
import zapier from 'zapier-platform-core';

import App from '../../index.js';

const appTester = zapier.createAppTester(App);
zapier.tools.env.inject();

describe('Slack Channels Resource Configuration', () => {
  describe('Resource Structure', () => {
    it('has channels resource defined', () => {
      expect(App.resources).toBeDefined();
      expect(App.resources.channels).toBeDefined();
    });

    it('has correct resource key and noun', () => {
      const channels = App.resources.channels;
      expect(channels.key).toBe('channels');
      expect(channels.noun).toBe('Channels');
    });

    it('has all required operations', () => {
      const channels = App.resources.channels;
      expect(channels.list).toBeDefined();
      expect(channels.search).toBeDefined();
      expect(channels.create).toBeDefined();
    });

    it('has sample and output fields', () => {
      const channels = App.resources.channels;
      expect(channels.sample).toBeDefined();
      expect(channels.outputFields).toBeDefined();
      expect(Array.isArray(channels.outputFields)).toBe(true);
    });
  });

  describe('List Operation', () => {
    it('has correct list operation structure', () => {
      const listOp = App.resources.channels.list;
      expect(listOp.display).toBeDefined();
      expect(listOp.display.label).toBe('New Channels');
      expect(listOp.display.description).toBe('Lists the channelss.');
      expect(listOp.operation).toBeDefined();
    });

    it('list operation has perform function', () => {
      const listOp = App.resources.channels.list;
      expect(listOp.operation.perform).toBeDefined();
      expect(typeof listOp.operation.perform).toBe('function');
    });

    it('list operation has empty input fields (no input required)', () => {
      const listOp = App.resources.channels.list;
      expect(listOp.operation.inputFields).toBeDefined();
      expect(Array.isArray(listOp.operation.inputFields)).toBe(true);
      expect(listOp.operation.inputFields).toHaveLength(0);
    });
  });

  describe('Search Operation', () => {
    it('has correct search operation structure', () => {
      const searchOp = App.resources.channels.search;
      expect(searchOp.display).toBeDefined();
      expect(searchOp.display.label).toBe('Find Channels');
      expect(searchOp.display.description).toBe('Finds a channels give.');
      expect(searchOp.operation).toBeDefined();
    });

    it('search operation has perform function', () => {
      const searchOp = App.resources.channels.search;
      expect(searchOp.operation.perform).toBeDefined();
      expect(typeof searchOp.operation.perform).toBe('function');
    });

    it('search operation has name input field', () => {
      const searchOp = App.resources.channels.search;
      expect(searchOp.operation.inputFields).toBeDefined();
      expect(Array.isArray(searchOp.operation.inputFields)).toBe(true);
      expect(searchOp.operation.inputFields).toHaveLength(1);
      
      const nameField = searchOp.operation.inputFields[0];
      expect(nameField.key).toBe('name');
      expect(nameField.required).toBe(true);
    });
  });

  describe('Create Operation', () => {
    it('has correct create operation structure', () => {
      const createOp = App.resources.channels.create;
      expect(createOp.display).toBeDefined();
      expect(createOp.display.label).toBe('Create Channels');
      expect(createOp.display.description).toBe('Creates a new channels.');
      expect(createOp.operation).toBeDefined();
    });

    it('create operation has perform function', () => {
      const createOp = App.resources.channels.create;
      expect(createOp.operation.perform).toBeDefined();
      expect(typeof createOp.operation.perform).toBe('function');
    });

    it('create operation has correct input fields', () => {
      const createOp = App.resources.channels.create;
      expect(createOp.operation.inputFields).toBeDefined();
      expect(Array.isArray(createOp.operation.inputFields)).toBe(true);
      expect(createOp.operation.inputFields).toHaveLength(2);
      
      const nameField = createOp.operation.inputFields[0];
      expect(nameField.key).toBe('name');
      expect(nameField.required).toBe(true);
      expect(nameField.label).toBe('Channel Name');
      
      const privateField = createOp.operation.inputFields[1];
      expect(privateField.key).toBe('is_private');
      expect(privateField.label).toBe('Private Channel');
      expect(privateField.type).toBe('boolean');
      expect(privateField.required).toBe(false);
    });
  });

  describe('Sample Data', () => {
    it('has valid sample channel', () => {
      const sample = App.resources.channels.sample;
      expect(sample).toBeDefined();
      expect(sample.id).toBe('C1234567890');
      expect(sample.name).toBe('general');
      expect(typeof sample.is_private).toBe('boolean');
      expect(typeof sample.created).toBe('number');
      expect(sample.creator).toBeDefined();
    });

    it('sample has all required fields', () => {
      const sample = App.resources.channels.sample;
      const requiredFields = ['id', 'name', 'is_channel', 'is_private', 'created', 'creator'];
      requiredFields.forEach(field => {
        expect(sample).toHaveProperty(field);
      });
    });
  });

  describe('Output Fields', () => {
    it('has proper output fields defined', () => {
      const outputFields = App.resources.channels.outputFields;
      expect(outputFields).toBeDefined();
      expect(Array.isArray(outputFields)).toBe(true);
      expect(outputFields.length).toBeGreaterThan(0);
    });

    it('output fields have correct structure', () => {
      const outputFields = App.resources.channels.outputFields;
      outputFields.forEach(field => {
        expect(field.key).toBeDefined();
        expect(field.label).toBeDefined();
        expect(field.type).toBeDefined();
      });
    });

    it('has expected output fields', () => {
      const outputFields = App.resources.channels.outputFields;
      const expectedFields = ['id', 'name', 'is_private', 'created', 'creator'];
      
      expectedFields.forEach(expectedKey => {
        const field = outputFields.find(f => f.key === expectedKey);
        expect(field).toBeDefined();
        expect(field.label).toBeDefined();
      });
    });
  });

  describe('Function Signatures', () => {
    it('all operation functions have correct signatures', () => {
      const channels = App.resources.channels;
      
      // List operation
      expect(channels.list.operation.perform.length).toBe(2); // z, bundle
      
      // Search operation  
      expect(channels.search.operation.perform.length).toBe(2); // z, bundle
      
      // Create operation
      expect(channels.create.operation.perform.length).toBe(2); // z, bundle
    });
  });

  describe('Dynamic Dropdown Helper', () => {
    it('getChannelsDropdown helper exists', async () => {
      const { getChannelsDropdown } = await import('../../resources/channels.js');
      expect(getChannelsDropdown).toBeDefined();
      expect(typeof getChannelsDropdown).toBe('function');
      expect(getChannelsDropdown.length).toBe(1); // z parameter
    });
  });
});

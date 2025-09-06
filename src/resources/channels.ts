import {
  defineInputFields,
  type PollingTriggerPerform,
  type Resource,
  type ZObject,
} from 'zapier-platform-core';

type SlackChannel = {
  id: string;
  name: string;
  is_archived?: boolean;
};

const fetchPage = async (z: ZObject, cursor?: string) => {
  const params: Record<string, any> = {
    types: "public_channel,private_channel",
    exclude_archived: true,
    limit: 200,
  };
  if (cursor) params.cursor = cursor;

  const resp = await z.request({
    method: "GET",
    url: "https://slack.com/api/conversations.list",
    params,
  });

  if (!resp.data.ok) {
    throw new z.errors.Error(
      `Slack error: ${resp.data.error || "unknown_error"}`,
      "SlackListError",
      400
    );
  }
  return resp.data as {
    ok: boolean;
    channels: SlackChannel[];
    response_metadata?: { next_cursor?: string };
  };
};

const getAllChannels = async (z: ZObject): Promise<SlackChannel[]> => {
  const all: SlackChannel[] = [];
  let cursor: string | undefined;

  for (let i = 0; i < 5; i++) {
    const data = await fetchPage(z, cursor);
    all.push(...(data.channels || []));
    cursor = data.response_metadata?.next_cursor || "";
    if (!cursor) break;
  }

  return all.filter((c) => !c.is_archived);
};

// get a list of channelss
const performList = (async (z, bundle) => {
  const channels = await getAllChannels(z);
  return channels;
}) satisfies PollingTriggerPerform;

const searchInputFields = defineInputFields([
  {
    key: 'name',
    required: true,
    helpText: 'Triggers when find the Channels with this name.',
  },
]);

// find a particular channels by name (or other search criteria)
const performSearch = async (z: any, bundle: any) => {
  const channels = await getAllChannels(z);
  const searchName = bundle.inputData.name.toLowerCase();
  
  return channels.filter((channel: SlackChannel) => 
    channel.name.toLowerCase().includes(searchName)
  );
};

const createInputFields = defineInputFields([
  { 
    key: 'name', 
    required: true, 
    label: 'Channel Name',
    helpText: 'Name of the channel to create (without #). Must be lowercase, no spaces or special characters.'
  },
  { 
    key: 'is_private', 
    label: 'Private Channel', 
    type: 'boolean',
    required: false,
    helpText: 'Whether to create a private channel. Defaults to public.'
  },
]);

// creates a new channels
const performCreate = async (z: any, bundle: any) => {
  const response = await z.request({
    method: 'POST',
    url: 'https://slack.com/api/conversations.create',
    body: {
      name: bundle.inputData.name,
      is_private: bundle.inputData.is_private || false,
    },
  });

  if (!response.data.ok) {
    throw new z.errors.Error(
      `Slack error: ${response.data.error || "unknown_error"}`,
      "SlackCreateError",
      400
    );
  }
  
  return response.data.channel;
};

export const getChannelsDropdown = async (z: ZObject) => {
  const channels = await getAllChannels(z);
  return channels.map((c) => ({
    label: `#${c.name}`,
    value: c.id,
  }));
};

export default {
  // see here for a full list of available properties:
  // https://github.com/zapier/zapier-platform/blob/main/packages/schema/docs/build/schema.md#resourceschema
  key: 'channels',
  noun: 'Channels',

  // If `get` is defined, it will be called after a `search` or `create`
  // useful if your `searches` and `creates` return sparse objects
  // get: {
  //   display: {
  //     label: 'Get Channels',
  //     description: 'Gets a channels.'
  //   },
  //   operation: {
  //     inputFields: [
  //       {key: 'id', required: true}
  //     ],
  //     perform: defineMe
  //   }
  // },

  list: {
    display: {
      label: 'New Channels',
      description: 'Lists the channelss.',
    },
    operation: {
      perform: performList,
      // `inputFields` defines the fields a user could provide
      // Zapier will pass them in as `bundle.inputData` later. They're optional on triggers, but required on searches and creates.
      inputFields: [],
    },
  },

  search: {
    display: {
      label: 'Find Channels',
      description: 'Finds a channels give.',
    },
    operation: {
      inputFields: searchInputFields,
      perform: performSearch,
    },
  },

  create: {
    display: {
      label: 'Create Channels',
      description: 'Creates a new channels.',
    },
    operation: {
      inputFields: createInputFields,
      perform: performCreate,
    },
  },

  // In cases where Zapier needs to show an example record to the user, but we are unable to get a live example
  // from the API, Zapier will fallback to this hard-coded sample. It should reflect the data structure of
  // returned records, and have obvious placeholder values that we can show to any user.
  // In this resource, the sample is reused across all methods
  sample: {
    id: 'C1234567890',
    name: 'general',
    is_channel: true,
    is_group: false,
    is_im: false,
    is_mpim: false,
    is_private: false,
    created: 1449252889,
    is_archived: false,
    is_general: true,
    unlinked: 0,
    name_normalized: 'general',
    is_shared: false,
    parent_conversation: null,
    creator: 'U061F7AUR',
    is_ext_shared: false,
    is_org_shared: false,
    shared_team_ids: ['T061EG9R6'],
    pending_shared: [],
    pending_connected_team_ids: [],
    is_pending_ext_shared: false,
  },

  // If fields are custom to each user (like spreadsheet columns), `outputFields` can create human labels
  // For a more complete example of using dynamic fields see
  // https://github.com/zapier/zapier-platform/tree/main/packages/cli#customdynamic-fields
  // Alternatively, a static field definition can be provided, to specify labels for the fields
  // In this resource, these output fields are reused across all resources
  outputFields: [
    { key: 'id', label: 'Channel ID', type: 'string' },
    { key: 'name', label: 'Channel Name', type: 'string' },
    { key: 'is_private', label: 'Is Private', type: 'boolean' },
    { key: 'created', label: 'Created Timestamp', type: 'number' },
    { key: 'creator', label: 'Creator User ID', type: 'string' },
  ],
} satisfies Resource;

import {
  defineInputFields,
  defineCreate,
  type CreatePerform,
  type InferInputData,
} from 'zapier-platform-core';

const inputFields = defineInputFields([
  {
    key: 'channel',
    label: 'Channel',
    required: true,
    helpText: 'Select the Slack channel to send the message to.',
    dynamic: 'channels.id.name',
  },
  {
    key: 'text',
    label: 'Message Text',
    type: 'text',
    required: true,
    helpText: 'The message text to send to the channel.',
  },
]);

// send a message to a Slack channel
const perform = (async (z, bundle) => {
  const { channel, text } = bundle.inputData as { channel: string; text: string };

  const response = await z.request({
    method: 'POST',
    url: 'https://slack.com/api/chat.postMessage',
    body: {
      channel,
      text,
    },
  });

  if (!response.data.ok) {
    throw new z.errors.Error(
      `Slack error: ${response.data.error || "unknown_error"}`,
      "SlackPostError",
      400
    );
  }

  // this should return a single object
  return response.data;
}) satisfies CreatePerform<InferInputData<typeof inputFields>>;

export default defineCreate({
  // see here for a full list of available properties:
  // https://github.com/zapier/zapier-platform/blob/main/packages/schema/docs/build/schema.md#createschema
  key: 'publish',
  noun: 'Message',

  display: {
    label: 'Send Message to Slack',
    description: 'Send a message to a selected Slack channel.'
  },

  operation: {
    perform,

    // `inputFields` defines the fields a user could provide
    // Zapier will pass them in as `bundle.inputData` later. They're optional.
    // End-users will map data into these fields. In general, they should have any fields that the API can accept. Be sure to accurately mark which fields are required!
    inputFields,

    // In cases where Zapier needs to show an example record to the user, but we are unable to get a live example
    // from the API, Zapier will fallback to this hard-coded sample. It should reflect the data structure of
    // returned records, and have obvious placeholder values that we can show to any user.
    sample: {
      ok: true,
      channel: 'C1234567890',
      message: {
        text: 'Hello from Zapier!',
        user: 'U1234567890',
        ts: '1723555123.000001',
        team: 'T1234567890',
        user_team: 'T1234567890',
        source_team: 'T1234567890',
        user_profile: {
          avatar_hash: 'ge3b51ca72de',
          image_72: 'https://secure.gravatar.com/avatar/example.jpg',
          first_name: 'Example',
          real_name: 'Example User',
          display_name: 'Example User',
          team: 'T1234567890',
          name: 'example.user',
          is_restricted: false,
          is_ultra_restricted: false
        }
      }
    },

    // If fields are custom to each user (like spreadsheet columns), `outputFields` can create human labels
    // For a more complete example of using dynamic fields see
    // https://github.com/zapier/zapier-platform/tree/main/packages/cli#customdynamic-fields
    // Alternatively, a static field definition can be provided, to specify labels for the fields
    outputFields: [
      { key: 'ok', label: 'Success', type: 'boolean' },
      { key: 'channel', label: 'Channel ID', type: 'string' },
      { key: 'message.text', label: 'Message Object', type: 'string' },
    ],
  },
});

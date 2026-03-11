/**
 * OpenAPI 3.0 spec for Phedra API.
 * All API routes are defined here so Swagger UI is never empty.
 */
module.exports = {
  openapi: '3.0.0',
  info: {
    title: 'Phedra',
    version: '1.0.0',
    description: 'Real-time chat with 1:1, group chat, and AI assistant',
  },
  servers: [{ url: '/api', description: 'API base' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  security: [{ bearerAuth: [] }],
  tags: [
    { name: 'Health', description: 'Health check' },
    { name: 'Auth', description: 'Register and login' },
    { name: 'Rooms', description: 'Chat rooms' },
    { name: 'Messages', description: 'Messages and AI' },
    { name: 'Users', description: 'User profile and friends' },
    { name: 'AI', description: 'AI assistant' },
  ],
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        tags: ['Health'],
        security: [],
        responses: { 200: { description: 'Service is running' } },
      },
    },
    '/auth/register': {
      post: {
        summary: 'Register a new user',
        tags: ['Auth'],
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['username', 'email', 'phone', 'password'],
                properties: {
                  name: { type: 'string', description: 'Display name' },
                  username: { type: 'string', minLength: 2, maxLength: 30 },
                  email: { type: 'string', format: 'email' },
                  phone: { type: 'string', description: 'Phone number (e.g. +92 300 1234567)' },
                  password: { type: 'string', minLength: 6 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'User created' },
          409: { description: 'Email or username already in use' },
        },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Login and get JWT',
        tags: ['Auth'],
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Returns token and user' },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/rooms': {
      get: {
        summary: 'List my chat rooms',
        tags: ['Rooms'],
        responses: { 200: { description: 'List of rooms with last message' } },
      },
    },
    '/rooms/direct': {
      post: {
        summary: 'Create or get 1:1 chat room',
        tags: ['Rooms'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['otherUserPhone'],
                properties: { otherUserPhone: { type: 'string', description: 'Phone number of the other user' } },
              },
            },
          },
        },
        responses: {
          201: { description: 'Room created or existing' },
          404: { description: 'User not found' },
        },
      },
    },
    '/rooms/group': {
      post: {
        summary: 'Create group room (admin only)',
        tags: ['Rooms'],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string' },
                  topic: { type: 'string' },
                  memberPhones: { type: 'array', items: { type: 'string' }, description: 'Phone numbers to add as members' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Group room created' },
          403: { description: 'Admin role required' },
        },
      },
    },
    '/rooms/{roomId}': {
      get: {
        summary: 'Get room details',
        tags: ['Rooms'],
        parameters: [{ in: 'path', name: 'roomId', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Room details' },
          403: { description: 'Not a member' },
          404: { description: 'Room not found' },
        },
      },
    },
    '/rooms/{roomId}/members': {
      post: {
        summary: 'Add member to group room by phone (admin only)',
        tags: ['Rooms'],
        parameters: [{ in: 'path', name: 'roomId', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['phone'],
                properties: { phone: { type: 'string', description: 'Phone number of user to add' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Member added' },
          403: { description: 'Admin only' },
          404: { description: 'Room or user not found' },
        },
      },
    },
    '/rooms/{roomId}/members/{userId}': {
      delete: {
        summary: 'Remove member from group room (admin only)',
        tags: ['Rooms'],
        parameters: [
          { in: 'path', name: 'roomId', required: true, schema: { type: 'string' } },
          { in: 'path', name: 'userId', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Member removed' },
          403: { description: 'Admin only' },
        },
      },
    },
    '/rooms/{roomId}/messages': {
      get: {
        summary: 'Get messages in room',
        tags: ['Messages'],
        parameters: [
          { in: 'path', name: 'roomId', required: true, schema: { type: 'string' } },
          { in: 'query', name: 'limit', schema: { type: 'integer', default: 50 } },
          { in: 'query', name: 'before', schema: { type: 'string', format: 'date-time' } },
        ],
        responses: {
          200: { description: 'List of messages' },
          403: { description: 'Not a member' },
        },
      },
      post: {
        summary: 'Send a message',
        tags: ['Messages'],
        parameters: [{ in: 'path', name: 'roomId', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['content'],
                properties: {
                  content: { type: 'string' },
                  type: { type: 'string', enum: ['text', 'image', 'file'], default: 'text' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Message sent' },
          403: { description: 'Not a member' },
        },
      },
    },
    '/rooms/{roomId}/messages/seen': {
      post: {
        summary: 'Mark messages as seen (read receipts)',
        tags: ['Messages'],
        parameters: [{ in: 'path', name: 'roomId', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['messageIds'],
                properties: { messageIds: { type: 'array', items: { type: 'string' } } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Marked as seen' },
          403: { description: 'Not a member' },
        },
      },
    },
    '/rooms/{roomId}/ask-agent': {
      post: {
        summary: 'Ask AI assistant (trip plan, restaurant suggestions)',
        tags: ['Messages'],
        parameters: [{ in: 'path', name: 'roomId', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { message: { type: 'string', example: 'plan trip to Hunza' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'AI suggestion and saved messages' },
          403: { description: 'Not a member' },
        },
      },
    },
    '/users/profile': {
      get: {
        summary: 'Get current user profile',
        tags: ['Users'],
        responses: { 200: { description: 'User profile' } },
      },
    },
    '/users/friends': {
      get: {
        summary: 'List friends',
        tags: ['Users'],
        responses: { 200: { description: 'List of friends' } },
      },
    },
    '/users/users': {
      get: {
        summary: 'List users (for direct chat)',
        tags: ['Users'],
        responses: { 200: { description: 'List of users' } },
      },
    },
    '/users/friends/{friendId}': {
      post: {
        summary: 'Add friend',
        tags: ['Users'],
        parameters: [{ in: 'path', name: 'friendId', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Friend added' } },
      },
    },
    '/ai/suggest': {
      post: {
        summary: 'Get AI suggestion (standalone)',
        tags: ['AI'],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { message: { type: 'string' } },
              },
            },
          },
        },
        responses: { 200: { description: 'Suggestion and category' } },
      },
    },
  },
};

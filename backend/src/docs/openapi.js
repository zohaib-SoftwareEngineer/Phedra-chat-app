/**
 * OpenAPI (Swagger) documentation for Phedra API.
 * Paths are relative to server url: /api
 */

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Health check
 *     tags: [Health]
 *     security: []
 *     responses:
 *       200:
 *         description: Service is running
 */
// (route defined in routes/index.js)

/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, email, password]
 *             properties:
 *               name: { type: string, description: Display name }
 *               username: { type: string, minLength: 2, maxLength: 30 }
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 6 }
 *     responses:
 *       201: { description: User created }
 *       409: { description: Email or username already in use }
 */
// (route in authRoutes.js)

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Login and get JWT
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200: { description: Returns token and user }
 *       401: { description: Invalid credentials }
 */
// (route in authRoutes.js)

/**
 * @openapi
 * /rooms:
 *   get:
 *     summary: List my chat rooms
 *     tags: [Rooms]
 *     responses:
 *       200:
 *         description: List of rooms with last message
 */
// (route in roomRoutes.js)

/**
 * @openapi
 * /rooms/direct:
 *   post:
 *     summary: Create or get 1:1 chat room
 *     tags: [Rooms]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [otherUserId]
 *             properties:
 *               otherUserId: { type: string, description: MongoDB ObjectId of the other user }
 *     responses:
 *       201: { description: Room created or existing }
 *       404: { description: User not found }
 */
// (route in roomRoutes.js)

/**
 * @openapi
 * /rooms/group:
 *   post:
 *     summary: Create group room (admin only)
 *     tags: [Rooms]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string }
 *               topic: { type: string }
 *               memberIds: { type: array, items: { type: string } }
 *     responses:
 *       201: { description: Group room created }
 *       403: { description: Admin role required }
 */
// (route in roomRoutes.js)

/**
 * @openapi
 * /rooms/{roomId}:
 *   get:
 *     summary: Get room details
 *     tags: [Rooms]
 *     parameters:
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Room details }
 *       403: { description: Not a member }
 *       404: { description: Room not found }
 */
// (route in roomRoutes.js)

/**
 * @openapi
 * /rooms/{roomId}/members/{userId}:
 *   post:
 *     summary: Add member to group room (admin only)
 *     tags: [Rooms]
 *     parameters:
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Member added }
 *       403: { description: Admin only }
 *       404: { description: Room or user not found }
 *   delete:
 *     summary: Remove member from group room (admin only)
 *     tags: [Rooms]
 *     parameters:
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Member removed }
 *       403: { description: Admin only }
 */
// (route in roomRoutes.js)

/**
 * @openapi
 * /rooms/{roomId}/messages:
 *   get:
 *     summary: Get messages in room
 *     tags: [Messages]
 *     parameters:
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 50 }
 *       - in: query
 *         name: before
 *         schema: { type: string, format: date-time }
 *     responses:
 *       200: { description: List of messages }
 *       403: { description: Not a member }
 *   post:
 *     summary: Send a message
 *     tags: [Messages]
 *     parameters:
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [content]
 *             properties:
 *               content: { type: string }
 *               type: { type: string, enum: [text, image, file], default: text }
 *     responses:
 *       201: { description: Message sent }
 *       403: { description: Not a member }
 */
// (route in messageRoutes.js)

/**
 * @openapi
 * /rooms/{roomId}/messages/seen:
 *   post:
 *     summary: Mark messages as seen (read receipts)
 *     tags: [Messages]
 *     parameters:
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [messageIds]
 *             properties:
 *               messageIds: { type: array, items: { type: string } }
 *     responses:
 *       200: { description: Marked as seen }
 *       403: { description: Not a member }
 */
// (route in messageRoutes.js)

/**
 * @openapi
 * /rooms/{roomId}/ask-agent:
 *   post:
 *     summary: Ask AI assistant (e.g. trip plan, restaurant suggestions)
 *     tags: [Messages]
 *     parameters:
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message: { type: string, example: "plan trip to Hunza" }
 *     responses:
 *       200: { description: AI suggestion and saved messages }
 *       403: { description: Not a member }
 */
// (route in messageRoutes.js)

/**
 * @openapi
 * /users/profile:
 *   get:
 *     summary: Get current user profile
 *     tags: [Users]
 *     responses:
 *       200: { description: User profile }
 */
/**
 * @openapi
 * /users/friends:
 *   get:
 *     summary: List friends
 *     tags: [Users]
 *     responses:
 *       200: { description: List of friends }
 */
/**
 * @openapi
 * /users/users:
 *   get:
 *     summary: List users (for direct chat)
 *     tags: [Users]
 *     responses:
 *       200: { description: List of users }
 */
/**
 * @openapi
 * /users/friends/{friendId}:
 *   post:
 *     summary: Add friend
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: friendId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Friend added }
 */
// (routes in userRoutes.js)

/**
 * @openapi
 * /ai/suggest:
 *   post:
 *     summary: Get AI suggestion (standalone)
 *     tags: [AI]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message: { type: string }
 *     responses:
 *       200: { description: Suggestion and category }
 */
// (route in aiAgentRoutes.js)

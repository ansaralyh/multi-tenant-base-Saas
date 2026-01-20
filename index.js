const express = require("express");
const http = require("http");
// const databseConnection = require("./config/db");
const dotenv = require("dotenv").config();

const { Server } = require("socket.io");

const app = express();

// IMPORTANT: create HTTP server manually
const server = http.createServer(app);

// Attach socket.io to server
const io = new Server(server);

app.get("/", (req, res) => {
  res.send("Socket.IO server running");
});

// When a client connects
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  // Listen for message from client
  socket.on("message", (data) => {
    console.log("Message received:", data);

    // Send message back to client
    socket.emit("reply", "Message received successfully");
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});
// Database connection is handled via the pool in config/db.js

app.use(express.json());

const { inviteUser, getAllTenants } = require("./services/tenantService");

// Swagger setup
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerOptions = require('./config/swagger');

const specs = swaggerJsdoc(swaggerOptions);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(specs));

/**
 * @swagger
 * /admin/invite:
 *   post:
 *     summary: Invite a user to a tenant
 *     description: Creates a new tenant (if it doesn't exist) and invites a user as an admin.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - tenantName
 *             properties:
 *               email:
 *                 type: string
 *                 description: The email of the user to invite
 *                 example: user@example.com
 *               tenantName:
 *                 type: string
 *                 description: The name of the tenant organization
 *                 example: Acme Corp
 *     responses:
 *       200:
 *         description: User invited successfully
 *       400:
 *         description: Missing required fields
 *       500:
 *         description: Internal server error
 */
app.post("/admin/invite", async (req, res) => {
  const { email, tenantName } = req.body;
  if (!email || !tenantName) {
    return res.status(400).json({ error: "Email and Tenant Name are required" });
  }

  try {
    const user = await inviteUser(email, tenantName);
    res.json({ message: "User invited successfully", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /admin/tenants:
 *   get:
 *     summary: Get all tenants
 *     description: Retrieves a list of all registered tenants.
 *     responses:
 *       200:
 *         description: List of tenants
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   name:
 *                     type: string
 *                   schema_name:
 *                     type: string
 *                   created_at:
 *                     type: string
 *                     format: date-time
 *       500:
 *         description: Internal server error
 */
app.get("/admin/tenants", async (req, res) => {
  try {
    const tenants = await getAllTenants();
    res.json(tenants);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});



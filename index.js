const express = require("express");
const http = require("http");
const dotenv = require("dotenv").config();

// Initialize Sequelize models
const { initializeModels } = require("./models");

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
app.use(express.json());

// Initialize database models
initializeModels().catch(err => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
});

// Swagger setup
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerOptions = require('./config/swagger');

const specs = swaggerJsdoc(swaggerOptions);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(specs));

// Routes
const adminRoutes = require('./routes/adminRoutes');
app.use('/admin', adminRoutes);

server.listen(3000, () => {
  console.log("Server running on port 3000");
});



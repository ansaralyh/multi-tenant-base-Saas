const express = require("express");
const router = express.Router();
const {
  inviteUserController,
  getAllTenantsController,
} = require("../controllers/tenantController");

// Admin routes
router.post("/invite", inviteUserController);
router.get("/tenants", getAllTenantsController);

module.exports = router;

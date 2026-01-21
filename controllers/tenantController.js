const { inviteUser, getAllTenants } = require("../services/tenantService");

const inviteUserController = async (req, res) => {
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
};

const getAllTenantsController = async (req, res) => {
  try {
    const tenants = await getAllTenants();
    res.json(tenants);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  inviteUserController,
  getAllTenantsController,
};

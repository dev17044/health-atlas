require('dotenv').config();
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('../modules/User');

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  const exists = await User.findOne({ email: 'admin@healthatlas.com' });
  if (exists) {
    console.log('admin already there');
    return process.exit();
  }
  const password = await bcrypt.hash('admin123', 10);
  await User.create({
    name: 'Admin',
    email: 'admin@healthatlas.com',
    password,
    role: 'admin',
    approved: true,
  });
  console.log('admin created');
  process.exit();
}

run();

import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "../config/database";

async function createAdmin() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error("Admin credentials are missing");
  }

  if (password.length < 12) {
    throw new Error("Use at least 12 characters");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await db.execute(
    `INSERT INTO users
      (name, email, password_hash, role)
     VALUES (?, ?, ?, 'admin')`,
    [name, email.toLowerCase().trim(), passwordHash]
  );

  console.log("Admin account created successfully");
}

createAdmin()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.end();
  });
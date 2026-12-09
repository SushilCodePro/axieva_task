import "dotenv/config";
import bcrypt from "bcrypt";
import { connectDB, disconnectDB } from "./config/db.js";
import { User } from "./models/User.js";
import { RefreshToken } from "./models/RefreshToken.js";

// EMP005 has no data in the external api, to show the NOT_FOUND case
const demoUsers = [
  { name: "Hina Rao", email: "hr@demo.local", role: "HR", employeeCode: "EMP001", department: "Human Resources", designation: "HR Manager", joiningDate: "2019-04-01" },
  { name: "Mohan Das", email: "manager@demo.local", role: "MANAGER", employeeCode: "EMP002", department: "Engineering", designation: "Engineering Manager", joiningDate: "2020-07-15" },
  { name: "Asha Verma", email: "asha@demo.local", role: "EMPLOYEE", employeeCode: "EMP003", department: "Engineering", designation: "Software Engineer", joiningDate: "2022-01-10" },
  { name: "Ravi Kumar", email: "ravi@demo.local", role: "EMPLOYEE", employeeCode: "EMP004", department: "Sales", designation: "Sales Executive", joiningDate: "2023-03-20" },
  { name: "Neha Singh", email: "neha@demo.local", role: "EMPLOYEE", employeeCode: "EMP005", department: "Engineering", designation: "QA Engineer", joiningDate: "2024-06-03" },
];

const checkSetup = () => {
  if (process.env.NODE_ENV === "production") {
    console.error("Seed is not allowed in production");
    process.exit(1);
  }

  const { SEED_ADMIN_PASSWORD, SEED_USER_PASSWORD } = process.env;
  if (!SEED_ADMIN_PASSWORD || !SEED_USER_PASSWORD) {
    console.error("Set SEED_ADMIN_PASSWORD and SEED_USER_PASSWORD in .env");
    process.exit(1);
  }
  if (SEED_ADMIN_PASSWORD.length < 8 || SEED_USER_PASSWORD.length < 8) {
    console.error("Seed passwords should be at least 8 chars");
    process.exit(1);
  }
};

// HR + manager use the admin password, employees use the user password
const passwordFor = (role) =>
  role === "EMPLOYEE" ? process.env.SEED_USER_PASSWORD : process.env.SEED_ADMIN_PASSWORD;

const run = async () => {
  checkSetup();
  await connectDB();

  // demo db only: start clean so old users / sessions don't stay around
  await User.deleteMany({});
  await RefreshToken.deleteMany({});
  await User.syncIndexes();

  for (const data of demoUsers) {
    const passwordHash = await bcrypt.hash(passwordFor(data.role), 12);
    await User.create({ ...data, joiningDate: new Date(data.joiningDate), passwordHash });
  }

  console.table(demoUsers.map(({ name, email, role, employeeCode }) => ({ name, email, role, employeeCode })));
};

run()
  .catch((err) => {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => disconnectDB());

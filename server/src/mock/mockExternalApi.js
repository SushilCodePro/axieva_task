import { Router } from "express";

const profiles = {
  EMP001: {
    phone: "+91 98100 11111",
    location: "Mumbai",
    skills: ["Hiring", "Payroll"],
    experienceYears: 9,
    ssn: "111-11-1111",
    bankAccount: "XXXX1111",
  },
  EMP002: {
    phone: "+91 98100 22222",
    location: "Bengaluru",
    skills: ["Node.js", "System Design", "Leadership"],
    experienceYears: 11,
    ssn: "222-22-2222",
    bankAccount: "XXXX2222",
  },
  EMP003: {
    phone: "+91 98100 33333",
    location: "Pune",
    skills: ["React", "Node.js"],
    experienceYears: 4,
    ssn: "333-33-3333",
    bankAccount: "XXXX3333",
  },
  EMP004: {
    phone: "+91 98100 44444",
    location: "Delhi",
    skills: ["CRM", "Negotiation"],
    experienceYears: 2,
    ssn: "444-44-4444",
    bankAccount: "XXXX4444",
  },
};

const DELAY_MS = Number(process.env.MOCK_API_DELAY_MS) || 300;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const router = Router();

router.get("/profiles/:code", async (req, res) => {
  await sleep(DELAY_MS);

  const code = req.params.code;
  const profile = Object.hasOwn(profiles, code) ? profiles[code] : null;
  if (!profile) return res.status(404).json({ message: "Profile not found" });

  res.json({ employeeCode: code, ...profile });
});

export default router;

import * as employeeService from "../services/employeeService.js";

// who = only from the verified token, never from url/body
export const getMe = async (req, res) => {
  const employee = await employeeService.getMe(req.user);
  res.json({ data: employee });
};

// access is already checked by requireSelfOrAny
export const getByCode = async (req, res) => {
  const employee = await employeeService.getByCode(req.valid.params.code);
  res.json({ data: employee });
};

export const list = async (req, res) => {
  const employees = await employeeService.listEmployees();
  res.json({ data: employees });
};

export const update = async (req, res) => {
  const employee = await employeeService.updateEmployee(req.valid.params.code, req.body, req.user.employeeCode);
  res.json({ data: employee });
};

export const PERMISSIONS = Object.freeze({
  EMP_READ_OWN: "employee:read:own",
  EMP_READ_ANY: "employee:read:any",
  EMP_LIST: "employee:list",
  EMP_MANAGE: "employee:manage",
});

const { EMP_READ_OWN, EMP_READ_ANY, EMP_LIST, EMP_MANAGE } = PERMISSIONS;

export const ROLE_PERMISSIONS = Object.freeze({
  EMPLOYEE: [EMP_READ_OWN],
  MANAGER: [EMP_READ_OWN, EMP_READ_ANY],
  HR: [EMP_READ_OWN, EMP_READ_ANY, EMP_LIST, EMP_MANAGE],
});

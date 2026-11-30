import { z } from 'zod';

const adultDate = z.string().refine((value) => {
  const dob = new Date(`${value}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(dob.getTime())) return false;
  const today = new Date();
  let age = today.getUTCFullYear() - dob.getUTCFullYear();
  const month = today.getUTCMonth() - dob.getUTCMonth();
  if (month < 0 || (month === 0 && today.getUTCDate() < dob.getUTCDate())) age -= 1;
  return age >= 18;
}, 'DOB must be valid and the applicant must be at least 18');

export const enteredDataSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  aadhaarNumber: z.string().regex(/^\d{12}$/, 'Aadhaar must contain 12 digits').optional(),
  panNumber: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'PAN format is invalid').optional(),
  mobile: z.string().regex(/^\d{10}$/, 'Mobile must contain 10 digits').optional(),
  email: z.string().email('Email format is invalid').optional(),
  pincode: z.string().regex(/^\d{6}$/, 'PIN must contain 6 digits').optional(),
  dob: adultDate.optional(),
  address: z.string().trim().max(500).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
}).strict();

export const createAccountSchema = z.object({
  serviceType: z.string().trim().min(1),
  enteredData: enteredDataSchema.default({}),
});

export const updateAccountSchema = z.object({
  enteredData: enteredDataSchema.optional(),
  serviceType: z.string().trim().min(1).optional(),
}).refine((value) => value.enteredData || value.serviceType, 'At least one update is required');

export const accountIdParamSchema = z.object({
  accountId: z.string().regex(/^ACC-\d{8}-\d{4}$/, 'Account ID format is invalid'),
});

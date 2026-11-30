import { z } from 'zod';

const emptyToUndefined = (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value);

const optionalPattern = (regex, message, transform) => z.preprocess((value) => {
  const cleaned = emptyToUndefined(value);
  if (cleaned === undefined) return undefined;
  return transform ? transform(cleaned) : cleaned;
}, z.string().regex(regex, message).optional());

const adultDate = z.preprocess(
  emptyToUndefined,
  z.string().refine((value) => {
    const dob = new Date(`${value}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(dob.getTime())) return false;
    const today = new Date();
    let age = today.getUTCFullYear() - dob.getUTCFullYear();
    const month = today.getUTCMonth() - dob.getUTCMonth();
    if (month < 0 || (month === 0 && today.getUTCDate() < dob.getUTCDate())) age -= 1;
    return age >= 18;
  }, 'DOB must be valid (YYYY-MM-DD) and applicant must be at least 18').optional(),
);

export const enteredDataSchema = z.object({
  fullName: z.preprocess(emptyToUndefined, z.string().trim().min(2, 'Full name must be at least 2 characters').max(120).optional()),
  gender: z.preprocess(emptyToUndefined, z.enum(['Male', 'Female', 'Other', 'Prefer not to say']).optional()),
  aadhaarNumber: optionalPattern(/^\d{12}$/, 'Aadhaar must contain 12 digits', (v) => v.replace(/\s+/g, '')),
  panNumber: optionalPattern(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'PAN format is invalid (e.g. ABCDE1234F)', (v) => v.trim().toUpperCase()),
  mobile: optionalPattern(/^\d{10}$/, 'Mobile must contain 10 digits', (v) => v.replace(/\s+/g, '')),
  email: z.preprocess(emptyToUndefined, z.string().trim().email('Email format is invalid').optional()),
  pincode: optionalPattern(/^\d{6}$/, 'PIN code must contain 6 digits', (v) => v.trim()),
  dob: adultDate,
  address: z.preprocess(emptyToUndefined, z.string().trim().max(500).optional()),
  city: z.preprocess(emptyToUndefined, z.string().trim().max(100).optional()),
  state: z.preprocess(emptyToUndefined, z.string().trim().max(100).optional()),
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

export const employeeDecisionSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED', 'MORE_INFO_REQUESTED']),
  note: z.string().trim().min(3, 'Please provide a review note (at least 3 characters)').max(500),
  reviewerName: z.string().trim().min(2).max(80).optional(),
});

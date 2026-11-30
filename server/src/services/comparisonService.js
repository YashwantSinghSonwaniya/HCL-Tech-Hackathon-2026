import { getServiceConfig } from '../utils/servicesConfig.js';

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[.,&/-]/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return dp[a.length][b.length];
}

export function textSimilarity(a, b) {
  const x = normalizeText(a);
  const y = normalizeText(b);
  if (!x || !y) return 0;
  return Math.round((1 - levenshtein(x, y) / Math.max(x.length, y.length)) * 100);
}

const MONTHS = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
};

export function normalizeDate(raw) {
  const value = String(raw || '').trim();
  if (!value) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const dmy = value.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  const named = value.match(/^(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})$/);
  if (named) {
    const mm = MONTHS[named[2].slice(0, 3).toLowerCase()];
    if (mm) return `${named[3]}-${mm}-${named[1].padStart(2, '0')}`;
  }
  return value;
}

function compareTextField({ field, label, entered, extracted, sourceDocument, thresholdMatch = 92, thresholdPartial = 75 }) {
  if (!entered && !extracted) return null;
  if (!entered) {
    return {
      field, label, enteredValue: '', extractedValue: extracted, sourceDocument,
      status: 'MISSING', similarity: 0,
      detail: `Document shows "${extracted}", but customer left ${label} blank.`,
    };
  }
  if (!extracted) {
    return {
      field, label, enteredValue: entered, extractedValue: '', sourceDocument: 'Not detected',
      status: 'NOT_EXTRACTED', similarity: null,
      detail: `Gemini could not read ${label} from the uploaded documents.`,
    };
  }
  const similarity = textSimilarity(entered, extracted);
  if (similarity >= thresholdMatch) {
    return {
      field, label, enteredValue: entered, extractedValue: extracted, sourceDocument,
      status: 'MATCH', similarity,
      detail: `Customer input matches document (${similarity}% similarity).`,
    };
  }
  if (similarity >= thresholdPartial) {
    return {
      field, label, enteredValue: entered, extractedValue: extracted, sourceDocument,
      status: 'PARTIAL', similarity,
      detail: `Close match (${similarity}%): "${entered}" vs "${extracted}". Needs human check.`,
    };
  }
  return {
    field, label, enteredValue: entered, extractedValue: extracted, sourceDocument,
    status: 'MISMATCH', similarity,
    detail: `Mismatch (${similarity}%): entered "${entered}" differs from "${extracted}" on ${sourceDocument}.`,
  };
}

function compareExactCode({ field, label, entered, extracted, sourceDocument, normalizeFn = (v) => String(v || '').trim().toUpperCase() }) {
  if (!entered && !extracted) return null;
  if (!entered) {
    return {
      field, label, enteredValue: '', extractedValue: extracted, sourceDocument,
      status: 'MISSING', similarity: 0,
      detail: `Document contains ${label} "${extracted}", but customer input is blank.`,
    };
  }
  if (!extracted) {
    return {
      field, label, enteredValue: entered, extractedValue: '', sourceDocument: 'Not detected',
      status: 'NOT_EXTRACTED', similarity: null,
      detail: `${label} was not found on the uploaded documents.`,
    };
  }
  const a = normalizeFn(entered);
  const b = normalizeFn(extracted);
  if (a === b) {
    return {
      field, label, enteredValue: entered, extractedValue: extracted, sourceDocument,
      status: 'MATCH', similarity: 100,
      detail: `${label} matches ${sourceDocument} exactly.`,
    };
  }
  return {
    field, label, enteredValue: entered, extractedValue: extracted, sourceDocument,
    status: 'MISMATCH', similarity: textSimilarity(a, b),
    detail: `Entered ${label} (${a}) does not match ${b} on ${sourceDocument}.`,
  };
}

function compareAadhaar(entered, extracted, sourceDocument) {
  if (!entered && !extracted) return null;
  if (!entered) {
    return {
      field: 'aadhaarNumber', label: 'Aadhaar Number', enteredValue: '', extractedValue: extracted, sourceDocument,
      status: 'MISSING', similarity: 0,
      detail: 'Aadhaar was read from document, but customer did not enter Aadhaar.',
    };
  }
  if (!extracted) {
    return {
      field: 'aadhaarNumber', label: 'Aadhaar Number', enteredValue: entered, extractedValue: '', sourceDocument: 'Not detected',
      status: 'NOT_EXTRACTED', similarity: null,
      detail: 'Aadhaar number was not clearly readable on the uploaded document.',
    };
  }
  const enteredDigits = String(entered).replace(/\D/g, '');
  const extractedDigits = String(extracted).replace(/\D/g, '');
  if (enteredDigits === extractedDigits && enteredDigits.length === 12) {
    return {
      field: 'aadhaarNumber', label: 'Aadhaar Number', enteredValue: entered, extractedValue: extracted, sourceDocument,
      status: 'MATCH', similarity: 100,
      detail: '12-digit Aadhaar matches the uploaded Aadhaar card.',
    };
  }
  // Masked Aadhaar card often shows only the last 4 digits (e.g. XXXX XXXX 1111)
  if (/[x*]/i.test(extracted) && extractedDigits.length === 4 && enteredDigits.endsWith(extractedDigits)) {
    return {
      field: 'aadhaarNumber', label: 'Aadhaar Number', enteredValue: entered, extractedValue: extracted, sourceDocument,
      status: 'PARTIAL', similarity: 80,
      detail: `Masked Aadhaar card last 4 digits (${extractedDigits}) match customer Aadhaar. Needs reviewer confirmation.`,
    };
  }
  return {
    field: 'aadhaarNumber', label: 'Aadhaar Number', enteredValue: entered, extractedValue: extracted, sourceDocument,
    status: 'MISMATCH', similarity: 0,
    detail: `Entered Aadhaar differs from "${extracted}" read on ${sourceDocument}.`,
  };
}

function compareDob(entered, extracted, sourceDocument) {
  if (!entered && !extracted) return null;
  if (!entered) {
    return {
      field: 'dob', label: 'Date of Birth', enteredValue: '', extractedValue: extracted, sourceDocument,
      status: 'MISSING', similarity: 0,
      detail: `Document shows DOB "${extracted}", but customer left DOB blank.`,
    };
  }
  if (!extracted) {
    return {
      field: 'dob', label: 'Date of Birth', enteredValue: entered, extractedValue: '', sourceDocument: 'Not detected',
      status: 'NOT_EXTRACTED', similarity: null,
      detail: 'Date of birth was not found on the uploaded documents.',
    };
  }
  const normEntered = normalizeDate(entered);
  const normExtracted = normalizeDate(extracted);
  if (normEntered === normExtracted) {
    return {
      field: 'dob', label: 'Date of Birth', enteredValue: entered, extractedValue: extracted, sourceDocument,
      status: 'MATCH', similarity: 100,
      detail: 'Date of birth matches the document.',
    };
  }
  if (/^\d{4}$/.test(normExtracted) && normEntered.startsWith(`${normExtracted}-`)) {
    return {
      field: 'dob', label: 'Date of Birth', enteredValue: entered, extractedValue: extracted, sourceDocument,
      status: 'PARTIAL', similarity: 80,
      detail: `Document prints birth year (${normExtracted}), matching entered DOB year.`,
    };
  }
  return {
    field: 'dob', label: 'Date of Birth', enteredValue: entered, extractedValue: extracted, sourceDocument,
    status: 'MISMATCH', similarity: 0,
    detail: `Entered DOB (${normEntered}) does not match "${extracted}" on ${sourceDocument}.`,
  };
}

function compareGender(entered, extracted, sourceDocument) {
  if (!entered && !extracted) return null;
  if (!entered) {
    return {
      field: 'gender', label: 'Gender', enteredValue: '', extractedValue: extracted, sourceDocument,
      status: 'MISSING', similarity: 0,
      detail: `Gender "${extracted}" was read on ${sourceDocument}, but not selected in application.`,
    };
  }
  if (!extracted) {
    return {
      field: 'gender', label: 'Gender', enteredValue: entered, extractedValue: '', sourceDocument: 'Not detected',
      status: 'NOT_EXTRACTED', similarity: null,
      detail: 'Gender is not stated or detected on the uploaded documents.',
    };
  }
  const norm = (g) => {
    const s = String(g || '').trim().toLowerCase();
    if (s.startsWith('m')) return 'M';
    if (s.startsWith('f')) return 'F';
    return s;
  };
  const match = norm(entered) === norm(extracted);
  return {
    field: 'gender', label: 'Gender', enteredValue: entered, extractedValue: extracted, sourceDocument,
    status: match ? 'MATCH' : 'MISMATCH', similarity: match ? 100 : 0,
    detail: match
      ? `Gender matches ${sourceDocument} (${entered}).`
      : `Entered gender (${entered}) does not match "${extracted}" printed on ${sourceDocument}.`,
  };
}

function generateImprovementGuide({ missingDocs, fields, formatChecks }) {
  const items = [];

  if (missingDocs.length > 0) {
    items.push({
      id: 'imp-missing-docs',
      field: 'Documents',
      priority: 'HIGH',
      issue: `Missing required document(s): ${missingDocs.join(', ')}`,
      howToImprove: `Go back to "Upload Documents" and upload clear copies of ${missingDocs.join(' and ')}. All mandatory documents are required by banking KYC guidelines.`,
      action: 'REUPLOAD_DOC',
    });
  }

  for (const f of fields) {
    if (f.status === 'MISMATCH') {
      let advice = `The ${f.label} you typed ("${f.enteredValue}") does not match the value extracted from your ${f.sourceDocument} ("${f.extractedValue}").`;
      if (f.field === 'panNumber') {
        advice += ' Verify that your entered 10-character PAN matches the card exactly, or upload a clearer image of your PAN card.';
      } else if (f.field === 'dob') {
        advice += ' Ensure your entered Date of Birth strictly aligns with the date printed on your identity card.';
      } else if (f.field === 'fullName') {
        advice += ' If your name has changed, has married name, or initials, re-enter your exact legal name as printed on your PAN or Aadhaar card.';
      } else if (f.field === 'gender') {
        advice += ' Change the selected gender to match what is printed on your Aadhaar card.';
      } else if (f.field === 'aadhaarNumber') {
        advice += ' Verify that your 12-digit Aadhaar number is typed correctly without spaces.';
      }
      items.push({
        id: `imp-${f.field}`,
        field: f.label,
        priority: 'HIGH',
        issue: `${f.label} mismatch between form and ${f.sourceDocument}`,
        howToImprove: advice,
        action: 'EDIT_DETAILS',
      });
    } else if (f.status === 'PARTIAL') {
      let advice = `The ${f.label} partially matched (${f.similarity}%).`;
      if (f.field === 'aadhaarNumber') {
        advice += ' The uploaded Aadhaar card appears masked (only last 4 digits visible). A compliance officer will verify this.';
      } else {
        advice += ' Check for minor spelling differences or abbreviations. Align your input with the document if possible.';
      }
      items.push({
        id: `imp-${f.field}`,
        field: f.label,
        priority: 'MEDIUM',
        issue: `${f.label} needs reviewer verification`,
        howToImprove: advice,
        action: 'REVIEW_NEEDED',
      });
    } else if (f.status === 'MISSING') {
      items.push({
        id: `imp-${f.field}`,
        field: f.label,
        priority: 'HIGH',
        issue: `${f.label} was detected on document but left blank in application`,
        howToImprove: `Edit your details and fill in ${f.label} ("${f.extractedValue}" was detected on your document).`,
        action: 'EDIT_DETAILS',
      });
    } else if (f.status === 'NOT_EXTRACTED') {
      items.push({
        id: `imp-${f.field}`,
        field: f.label,
        priority: 'MEDIUM',
        issue: `${f.label} was not clearly readable on uploaded documents`,
        howToImprove: `Ensure your uploaded document is high resolution, well-lit, and not cropped or blurry. You can replace the file in the "Upload Documents" step.`,
        action: 'REUPLOAD_DOC',
      });
    }
  }

  for (const fc of (formatChecks || [])) {
    if (fc.status === 'fail') {
      items.push({
        id: fc.id,
        field: fc.label,
        priority: 'HIGH',
        issue: fc.detail,
        howToImprove: 'Correct the format in the customer details form before resubmitting.',
        action: 'EDIT_DETAILS',
      });
    }
  }

  if (items.length === 0) {
    items.push({
      id: 'imp-all-clear',
      field: 'All Checks',
      priority: 'LOW',
      issue: 'No discrepancies found',
      howToImprove: 'Your application is fully compliant! All uploaded documents and entered details match.',
      action: 'NONE',
    });
  }

  return items;
}

/**
 * Compare customer-entered form data against Gemini-extracted document data
 * and build structured stage + field verification results.
 */
export function compareCustomerWithDocuments({ account, extraction, aadhaarReference = null }) {
  const entered = account.entered_data || {};
  const merged = extraction.merged || {};
  const sources = extraction.sources || {};
  const service = getServiceConfig(account.service_type);

  const mandatoryDocs = service?.requiredDocuments?.mandatory || [];
  const uploadedTypes = new Set((account.documents || []).map((doc) => doc.type));
  const missingDocs = mandatoryDocs.filter((type) => !uploadedTypes.has(type));

  const fields = [
    compareTextField({
      field: 'fullName',
      label: 'Full Name',
      entered: entered.fullName || '',
      extracted: merged.fullName || '',
      sourceDocument: sources.fullName || 'Uploaded Document',
    }),
    compareGender(entered.gender || '', merged.gender || '', sources.gender || 'Aadhaar'),
    compareExactCode({
      field: 'panNumber',
      label: 'PAN Number',
      entered: entered.panNumber || '',
      extracted: merged.panNumber || '',
      sourceDocument: sources.panNumber || 'PAN Card',
      normalizeFn: (v) => String(v || '').replace(/\s+/g, '').toUpperCase(),
    }),
    compareAadhaar(entered.aadhaarNumber || '', merged.aadhaarNumber || '', sources.aadhaarNumber || 'Aadhaar'),
    compareDob(entered.dob || '', merged.dob || '', sources.dob || 'Uploaded Document'),
    compareExactCode({
      field: 'pincode',
      label: 'PIN Code',
      entered: entered.pincode || '',
      extracted: merged.pincode || '',
      sourceDocument: sources.pincode || 'Address / Aadhaar',
      normalizeFn: (v) => String(v || '').replace(/\D/g, ''),
    }),
    compareTextField({
      field: 'address',
      label: 'Address',
      entered: entered.address || '',
      extracted: merged.address || '',
      sourceDocument: sources.address || 'Address / Aadhaar',
      thresholdMatch: 80,
      thresholdPartial: 60,
    }),
  ].filter(Boolean);

  // Stage 1: Document Completeness
  const completenessChecks = [
    missingDocs.length === 0
      ? { id: 'docs-mandatory', label: 'Mandatory KYC documents', status: 'pass', detail: `All required documents uploaded (${mandatoryDocs.join(', ')}).` }
      : { id: 'docs-mandatory', label: 'Mandatory KYC documents', status: 'fail', detail: `Missing mandatory documents: ${missingDocs.join(', ')}.` },
    entered.fullName && entered.panNumber && entered.aadhaarNumber && entered.dob
      ? { id: 'fields-core', label: 'Core customer fields', status: 'pass', detail: 'Full name, PAN, Aadhaar, and DOB provided by customer.' }
      : { id: 'fields-core', label: 'Core customer fields', status: 'warn', detail: 'Some core identity fields are missing in the customer form.' },
  ];

  // Stage 2: Gemini AI Extraction
  const extractionChecks = (extraction.perDocument || []).map((doc, index) => {
    const ex = doc.extracted || {};
    const populatedCount = ['fullName', 'dob', 'panNumber', 'aadhaarNumber', 'address', 'pincode']
      .filter((key) => Boolean(ex[key])).length;
    return {
      id: `extract-${index}`,
      label: `${doc.declaredType} (${doc.fileName})`,
      status: populatedCount > 0 ? 'pass' : 'warn',
      detail: populatedCount > 0
        ? `Read via ${doc.modelUsed}: detected "${ex.detectedDocumentType || doc.declaredType}" with ${populatedCount} extracted field(s).`
        : `Read via ${doc.modelUsed}, but few structured fields were legible.`,
    };
  });

  // Stage 3: Customer vs Document Comparison
  const comparisonChecks = fields.map((item) => ({
    id: `cmp-${item.field}`,
    label: `${item.label} vs ${item.sourceDocument}`,
    status: item.status === 'MATCH' ? 'pass' : (item.status === 'PARTIAL' || item.status === 'NOT_EXTRACTED') ? 'warn' : 'fail',
    detail: item.detail,
  }));

  // Stage 4: Format & Reference Checks
  const formatChecks = [];
  if (entered.panNumber) {
    const panValid = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(entered.panNumber.toUpperCase());
    formatChecks.push({
      id: 'fmt-pan',
      label: 'PAN format check',
      status: panValid ? 'pass' : 'fail',
      detail: panValid ? `${entered.panNumber.toUpperCase()} follows valid 10-character PAN format.` : 'PAN format is invalid.',
    });
  }
  if (entered.aadhaarNumber) {
    const aadhaarValid = /^\d{12}$/.test(entered.aadhaarNumber);
    formatChecks.push({
      id: 'fmt-aadhaar',
      label: 'Aadhaar format check',
      status: aadhaarValid ? 'pass' : 'fail',
      detail: aadhaarValid ? '12-digit Aadhaar format is valid.' : 'Aadhaar must be 12 digits.',
    });
  }
  if (aadhaarReference) {
    const refMatch = textSimilarity(entered.fullName, aadhaarReference.full_name) >= 90
      && normalizeDate(entered.dob) === normalizeDate(aadhaarReference.dob);
    formatChecks.push({
      id: 'ref-aadhaar',
      label: 'Aadhaar registry reference',
      status: refMatch ? 'pass' : 'warn',
      detail: refMatch
        ? 'Matches synthetic Aadhaar registry record.'
        : 'Differs from synthetic Aadhaar registry record; flagged for employee verification.',
    });
  }

  const stages = [
    { stage: 'Completeness', checks: completenessChecks },
    { stage: 'Gemini extraction', checks: extractionChecks },
    { stage: 'Data comparison', checks: comparisonChecks },
    { stage: 'Format & registry', checks: formatChecks.length ? formatChecks : [{ id: 'fmt-ok', label: 'Format baseline', status: 'pass', detail: 'No format errors detected.' }] },
  ];

  const allChecks = stages.flatMap((stage) => stage.checks);
  const fails = allChecks.filter((check) => check.status === 'fail');
  const warns = allChecks.filter((check) => check.status === 'warn');

  let overallResult = 'PASS';
  let recommendedStatus = 'APPROVED';
  let summary = `All ${fields.filter((f) => f.status === 'MATCH').length} compared fields matched uploaded documents.`;

  if (fails.length > 0) {
    overallResult = 'FAIL';
    recommendedStatus = 'ACTION_REQUIRED';
    summary = `${fails.length} mismatch or missing requirement(s): ${fails.map((f) => f.label).slice(0, 3).join(', ')}.`;
  } else if (warns.length > 0) {
    overallResult = 'REVIEW_NEEDED';
    recommendedStatus = 'PENDING_REVIEW';
    summary = `${warns.length} item(s) need employee review: ${warns.map((w) => w.label).slice(0, 3).join(', ')}.`;
  }

  const improvements = generateImprovementGuide({ missingDocs, fields, formatChecks });

  return {
    overallResult,
    recommendedStatus,
    summary,
    fields,
    stages,
    improvements,
  };
}

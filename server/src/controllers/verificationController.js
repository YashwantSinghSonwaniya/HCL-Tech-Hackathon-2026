import {
  getAadhaarReference,
  getAccount,
  saveVerificationResult,
} from '../services/accountService.js';
import { extractAccountDocuments } from '../services/geminiService.js';
import { compareCustomerWithDocuments } from '../services/comparisonService.js';

export async function verifyAccountController(request, response, next) {
  try {
    const account = await getAccount(request.params.accountId);
    if (!account) {
      const error = new Error('Account not found');
      error.status = 404;
      throw error;
    }

    if (!account.documents || account.documents.length === 0) {
      const error = new Error('Upload at least one KYC document before running Gemini verification.');
      error.status = 400;
      throw error;
    }

    const extraction = await extractAccountDocuments(account.documents);
    const aadhaarNumber = account.entered_data?.aadhaarNumber || extraction.merged?.aadhaarNumber || null;
    const aadhaarReference = aadhaarNumber ? await getAadhaarReference(aadhaarNumber) : null;

    const comparison = compareCustomerWithDocuments({
      account,
      extraction,
      aadhaarReference,
    });

    const updatedAccount = await saveVerificationResult(account.account_id, {
      status: comparison.recommendedStatus,
      extractedData: extraction,
      fieldResults: {
        overallResult: comparison.overallResult,
        summary: comparison.summary,
        fields: comparison.fields,
        stages: comparison.stages,
      },
      overallResult: comparison.overallResult,
      decisionNote: comparison.summary,
      matchedAadhaar: aadhaarReference ? aadhaarReference.aadhaar_number : null,
      historySummary: `Gemini AI verified ${account.documents.length} document(s): ${comparison.summary}`,
      historyDetails: {
        overallResult: comparison.overallResult,
        matchedCount: comparison.fields.filter((f) => f.status === 'MATCH').length,
        totalCompared: comparison.fields.length,
      },
    });

    return response.json({
      account: updatedAccount,
      verification: comparison,
    });
  } catch (error) {
    return next(error);
  }
}

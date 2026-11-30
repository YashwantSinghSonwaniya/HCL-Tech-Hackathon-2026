import { env } from '../config/env.js';
import { readDocumentBuffer } from './documentService.js';

const EXTRACTION_PROMPT = `You read Indian banking KYC onboarding documents (PAN Card, Aadhaar Card, or Address Proof).
Return ONLY a valid JSON object with exactly these keys:
{
  "detectedDocumentType": "PAN Card" | "Aadhaar" | "Address Proof" | "Other",
  "fullName": "",
  "gender": "Male" | "Female" | "Other" | "",
  "dob": "",
  "panNumber": "",
  "aadhaarNumber": "",
  "address": "",
  "city": "",
  "state": "",
  "pincode": "",
  "notes": ""
}
Rules:
- Copy values accurately as printed on the document.
- For gender, return "Male", "Female", or "Other" if printed on Aadhaar or identity document (e.g. Male/M -> Male, Female/F -> Female), else "".
- For dob, prefer YYYY-MM-DD if a full date of birth is printed (e.g. 12/04/1993 -> 1993-04-12); if only birth year is printed, return that 4-digit year.
- For panNumber, uppercase 10-character PAN if printed, else "".
- For aadhaarNumber, return the 12-digit number without spaces if visible (or masked format like XXXX XXXX 1234 if masked on document), else "".
- Use "" for any field not present on this document. Never invent or guess values.`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function cleanExtractedObject(raw) {
  const source = Array.isArray(raw) ? raw[0] : raw;
  const obj = source && typeof source === 'object' ? source : {};
  const keys = [
    'detectedDocumentType', 'fullName', 'gender', 'dob', 'panNumber',
    'aadhaarNumber', 'address', 'city', 'state', 'pincode', 'notes',
  ];
  return Object.fromEntries(keys.map((key) => [key, String(obj[key] ?? '').trim()]));
}

function assertGeminiConfigured() {
  if (env.mockGemini) return;
  if (!env.geminiApiKey || env.geminiApiKey === 'replace-with-server-only-key') {
    const error = new Error(
      'GEMINI_API_KEY is not configured on the server. Add your key to server/.env to verify uploaded documents (or set MOCK_GEMINI=true for local simulation mode).',
    );
    error.status = 503;
    throw error;
  }
}

async function extractSingleBuffer({ buffer, mimeType, fileName, declaredType }) {
  if (env.mockGemini) {
    if (declaredType === 'PAN Card') {
      return {
        detectedDocumentType: 'PAN Card',
        fullName: 'Aarav Sharma',
        gender: '',
        dob: '1992-08-14',
        panNumber: 'ABCDE1234F',
        aadhaarNumber: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        notes: 'Offline demo simulation mode',
        modelUsed: 'mock-gemini-simulator',
      };
    }
    if (declaredType === 'Aadhaar') {
      return {
        detectedDocumentType: 'Aadhaar',
        fullName: 'Aarav Sharma',
        gender: 'Male',
        dob: '1992-08-14',
        panNumber: '',
        aadhaarNumber: 'XXXX XXXX 9012',
        address: 'Flat 402, Lotus Residency, MG Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560001',
        notes: 'Offline demo simulation mode',
        modelUsed: 'mock-gemini-simulator',
      };
    }
    return {
      detectedDocumentType: declaredType || 'Address Proof',
      fullName: 'Aarav Sharma',
      gender: '',
      dob: '',
      panNumber: '',
      aadhaarNumber: '',
      address: 'Flat 402, Lotus Residency, MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560001',
      notes: 'Offline demo simulation mode',
      modelUsed: 'mock-gemini-simulator',
    };
  }

  const base64Data = buffer.toString('base64');
  const body = JSON.stringify({
    contents: [
      {
        parts: [
          { text: `${EXTRACTION_PROMPT}\nDeclared upload slot: "${declaredType}".` },
          { inline_data: { mime_type: mimeType || 'application/pdf', data: base64Data } },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0,
    },
  });

  let lastError = 'Unknown Gemini API error';
  for (const model of env.geminiModels) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': env.geminiApiKey,
          },
          body,
        },
      );

      if (response.ok) {
        const payload = await response.json();
        const parts = payload.candidates?.[0]?.content?.parts ?? [];
        const text = parts
          .filter((part) => !part.thought)
          .map((part) => part.text ?? '')
          .join('')
          .replace(/```json|```/g, '')
          .trim();

        if (!text) {
          const reason = payload.candidates?.[0]?.finishReason || payload.promptFeedback?.blockReason || 'empty response';
          lastError = `${model} returned no text (${reason})`;
          break;
        }

        try {
          const parsed = cleanExtractedObject(JSON.parse(text));
          return { ...parsed, modelUsed: model };
        } catch {
          lastError = `${model} returned invalid JSON: ${text.slice(0, 100)}`;
          break;
        }
      }

      const errorText = await response.text();
      lastError = `${model} (${response.status}): ${errorText.slice(0, 160)}`;
      if (response.status === 400 || response.status === 404) break;
      if ([429, 500, 502, 503, 504].includes(response.status)) {
        await sleep(1000 * (attempt + 1));
        continue;
      }
      const err = new Error(`Gemini extraction failed for ${fileName}: ${lastError}`);
      err.status = 502;
      throw err;
    }
  }

  const err = new Error(`Gemini models unavailable while reading ${fileName}. Last error: ${lastError}`);
  err.status = 502;
  throw err;
}

function mergeExtractions(perDocument) {
  const byType = (type) => perDocument.find((item) => item.declaredType === type);
  const firstOf = (field) => {
    for (const item of perDocument) {
      if (item.extracted[field]) {
        return { value: item.extracted[field], source: item.declaredType };
      }
    }
    return { value: '', source: '' };
  };

  const panDoc = byType('PAN Card');
  const aadhaarDoc = byType('Aadhaar');
  const addressDoc = byType('Address Proof');

  const pick = (preferredDoc, field) => {
    if (preferredDoc?.extracted?.[field]) {
      return { value: preferredDoc.extracted[field], source: preferredDoc.declaredType };
    }
    return firstOf(field);
  };

  const fullName = pick(panDoc || aadhaarDoc, 'fullName');
  const gender = pick(aadhaarDoc, 'gender');
  const dob = pick(panDoc || aadhaarDoc, 'dob');
  const panNumber = pick(panDoc, 'panNumber');
  const aadhaarNumber = pick(aadhaarDoc, 'aadhaarNumber');
  const address = pick(addressDoc || aadhaarDoc, 'address');
  const city = pick(addressDoc || aadhaarDoc, 'city');
  const state = pick(addressDoc || aadhaarDoc, 'state');
  const pincode = pick(addressDoc || aadhaarDoc, 'pincode');

  return {
    merged: {
      fullName: fullName.value,
      gender: gender.value,
      dob: dob.value,
      panNumber: panNumber.value,
      aadhaarNumber: aadhaarNumber.value,
      address: address.value,
      city: city.value,
      state: state.value,
      pincode: pincode.value,
    },
    sources: {
      fullName: fullName.source,
      gender: gender.source,
      dob: dob.source,
      panNumber: panNumber.source,
      aadhaarNumber: aadhaarNumber.source,
      address: address.source,
      city: city.source,
      state: state.source,
      pincode: pincode.source,
    },
    perDocument,
  };
}

/** Read all uploaded customer documents with Gemini API and merge extracted KYC fields. */
export async function extractAccountDocuments(documents) {
  assertGeminiConfigured();

  const perDocument = [];
  for (const doc of documents) {
    if (!doc.storage_key) continue;
    const buffer = await readDocumentBuffer(doc.storage_key);
    const extracted = await extractSingleBuffer({
      buffer,
      mimeType: doc.mime,
      fileName: doc.original_name || doc.storage_key,
      declaredType: doc.type,
    });
    perDocument.push({
      declaredType: doc.type,
      fileName: doc.original_name || doc.storage_key,
      detectedDocumentType: extracted.detectedDocumentType,
      modelUsed: extracted.modelUsed,
      extracted,
    });
  }

  if (perDocument.length === 0) {
    const error = new Error('No stored document files were found on disk to extract.');
    error.status = 400;
    throw error;
  }

  return mergeExtractions(perDocument);
}

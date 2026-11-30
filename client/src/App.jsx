import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import http from './api/http.js';

const areas = [{ path: '/customer', label: 'Customer' }, { path: '/employee', label: 'Employee' }, { path: '/admin', label: 'Admin' }];

function LandingPage() {
  return <main className="mx-auto min-h-screen max-w-5xl px-6 py-16"><p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">DocCheck AI</p><h1 className="mt-3 text-4xl font-bold tracking-tight">Banking onboarding prototype</h1><p className="mt-4 max-w-2xl leading-7 text-slate-600">Choose an area to view its placeholder. Synthetic data only.</p><nav aria-label="Application areas" className="mt-10 grid gap-4 sm:grid-cols-3">{areas.map(({ path, label }) => <Link key={path} to={path} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-indigo-300"><span className="block text-lg font-semibold">{label}</span><span className="mt-2 block text-sm text-slate-600">{label} area placeholder</span></Link>)}</nav></main>;
}

function AreaPlaceholder({ title }) { return <main className="mx-auto min-h-screen max-w-5xl px-6 py-16"><Link to="/" className="text-sm font-medium text-indigo-700 hover:underline">Home</Link><h1 className="mt-8 text-3xl font-bold">{title} area</h1><p className="mt-3 text-slate-600">Placeholder page. No workflows or authentication have been added.</p></main>; }

function CustomerPage() {
  const [services, setServices] = useState({});
  const [serviceType, setServiceType] = useState('');
  const [step, setStep] = useState(0);
  const [account, setAccount] = useState(null);
  const [data, setData] = useState({});
  const [files, setFiles] = useState({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { http.get('/services').then(({ data: result }) => { setServices(result.services); setServiceType(Object.keys(result.services)[0] || ''); }).catch(() => setError('Unable to load services.')); }, []);
  const service = services[serviceType];
  const required = useMemo(() => service?.requiredDocuments?.mandatory || [], [service]);
  const setField = (event) => setData((current) => ({ ...current, [event.target.name]: event.target.value }));
  const createDraft = async () => { setError(''); try { const result = await http.post('/accounts', { serviceType, enteredData: data }); setAccount(result.data.account); setStep(2); } catch (requestError) { setError(requestError.response?.data?.error || 'Could not create the draft.'); } };
  const upload = async (type) => { const file = files[type]; if (!file || !account) return; const body = new FormData(); body.append('type', type); body.append('document', file); try { const result = await http.post(`/accounts/${account.account_id}/documents`, body, { headers: { 'Content-Type': 'multipart/form-data' } }); setAccount(result.data.account); setMessage(`${type} uploaded.`); } catch (requestError) { setError(requestError.response?.data?.error || `Could not upload ${type}.`); } };
  const updateDraft = async () => { try { const result = await http.put(`/accounts/${account.account_id}`, { enteredData: data }); setAccount(result.data.account); setMessage('Application saved as a draft.'); } catch (requestError) { setError(requestError.response?.data?.error || 'Could not save the application.'); } };
  const fields = [['fullName', 'Full name'], ['aadhaarNumber', 'Aadhaar number'], ['panNumber', 'PAN number'], ['mobile', 'Mobile'], ['email', 'Email'], ['dob', 'Date of birth'], ['pincode', 'PIN code'], ['address', 'Address'], ['city', 'City'], ['state', 'State']];

  return <main className="mx-auto min-h-screen max-w-4xl px-6 py-10"><Link to="/" className="text-sm font-medium text-indigo-700 hover:underline">Home</Link><h1 className="mt-6 text-3xl font-bold">Customer application</h1><div className="mt-8 grid grid-cols-4 gap-2 text-center text-xs font-medium sm:text-sm">{['Service', 'Personal details', 'Upload documents', 'Review & submit'].map((label, index) => <div key={label} className={`border-b-2 pb-3 ${index === step ? 'border-indigo-600 text-indigo-700' : 'border-slate-200 text-slate-500'}`}>{index + 1}. {label}</div>)}</div>{account && <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50 p-4"><p className="text-sm text-indigo-800">Your Account ID</p><p className="mt-1 text-2xl font-bold tracking-wide text-indigo-950">{account.account_id}</p><p className="mt-1 text-sm text-indigo-900">Save this ID. It is your access handle for this application.</p></div>}{error && <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}{message && <p className="mt-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}<section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    {step === 0 && <><label className="block text-sm font-medium">Service<select value={serviceType} onChange={(event) => setServiceType(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 p-3">{Object.keys(services).map((name) => <option key={name}>{name}</option>)}</select></label><button onClick={() => setStep(1)} className="mt-6 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white">Continue</button></>}
    {step === 1 && <><div className="grid gap-4 sm:grid-cols-2">{fields.map(([name, label]) => <label key={name} className="text-sm font-medium">{label}<input name={name} value={data[name] || ''} onChange={setField} type={name === 'dob' ? 'date' : 'text'} className="mt-2 w-full rounded-lg border border-slate-300 p-3" /></label>)}</div><button onClick={createDraft} className="mt-6 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white">Create draft</button></>}
    {step === 2 && <><h2 className="text-xl font-semibold">Required document checklist</h2><p className="mt-2 text-sm text-slate-600">Accepted types: {service?.acceptedDocumentTypes?.join(', ')}. Maximum size: 5 MB.</p><div className="mt-5 space-y-4">{required.map((type) => <div key={type} className="rounded-lg border border-slate-200 p-4"><label className="block text-sm font-medium">{type}<input type="file" accept="application/pdf,image/jpeg,image/png" onChange={(event) => setFiles((current) => ({ ...current, [type]: event.target.files[0] }))} className="mt-2 block w-full text-sm" /></label><button onClick={() => upload(type)} disabled={!files[type]} className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">Upload</button><span className="ml-3 text-sm text-slate-500">{account?.documents?.some((document) => document.type === type) ? 'Uploaded' : 'Pending'}</span></div>)}</div><button onClick={() => setStep(3)} className="mt-6 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white">Review</button></>}
    {step === 3 && <><h2 className="text-xl font-semibold">Review your application</h2><dl className="mt-5 grid gap-3 sm:grid-cols-2">{Object.entries(data).filter(([, value]) => value).map(([key, value]) => <div key={key}><dt className="text-xs uppercase text-slate-500">{key}</dt><dd className="font-medium">{value}</dd></div>)}</dl><p className="mt-5 text-sm text-slate-600">Documents uploaded: {account?.documents?.length || 0}. Save the draft now; review and submission workflow will be added in a later step.</p><button onClick={updateDraft} className="mt-6 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white">Save application</button></>}
  </section></main>;
}

export default function App() { return <Routes><Route path="/" element={<LandingPage />} /><Route path="/customer" element={<CustomerPage />} /><Route path="/employee" element={<AreaPlaceholder title="Employee" />} /><Route path="/admin" element={<AreaPlaceholder title="Admin" />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes>; }

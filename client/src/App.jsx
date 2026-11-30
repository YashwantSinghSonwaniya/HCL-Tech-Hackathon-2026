import React from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';

const areas = [
  { path: '/customer', label: 'Customer' },
  { path: '/employee', label: 'Employee' },
  { path: '/admin', label: 'Admin' },
];

function LandingPage() {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">DocCheck AI</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight">Banking onboarding prototype</h1>
      <p className="mt-4 max-w-2xl leading-7 text-slate-600">Choose an area to view its placeholder. Synthetic data only.</p>
      <nav aria-label="Application areas" className="mt-10 grid gap-4 sm:grid-cols-3">
        {areas.map(({ path, label }) => (
          <Link key={path} to={path} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300">
            <span className="block text-lg font-semibold">{label}</span>
            <span className="mt-2 block text-sm text-slate-600">{label} area placeholder</span>
          </Link>
        ))}
      </nav>
    </main>
  );
}

function AreaPlaceholder({ title }) {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-16">
      <Link to="/" className="text-sm font-medium text-indigo-700 hover:underline">Home</Link>
      <h1 className="mt-8 text-3xl font-bold">{title} area</h1>
      <p className="mt-3 text-slate-600">Placeholder page. No workflows or authentication have been added.</p>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/customer" element={<AreaPlaceholder title="Customer" />} />
      <Route path="/employee" element={<AreaPlaceholder title="Employee" />} />
      <Route path="/admin" element={<AreaPlaceholder title="Admin" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

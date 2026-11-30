export default function App() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-900">
      <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">DocCheck AI</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Customer onboarding, with human review.</h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-600">
          The prototype workspace is ready. Document extraction will provide fields for backend validation;
          an employee will make every approval or rejection decision.
        </p>
        <div className="mt-8 rounded-xl bg-indigo-50 p-4 text-sm text-indigo-950">
          Synthetic data only. A readable document is not proof that it is genuine.
        </div>
      </section>
    </main>
  );
}

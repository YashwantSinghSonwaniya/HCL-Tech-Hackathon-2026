import React, { useEffect, useMemo, useState } from 'react';
import StatusBadge from '../../components/StatusBadge.jsx';
import { Stepper } from '../../components/VerificationStages.jsx';
import {
  createCustomerAccount,
  deleteCustomerDocument,
  fetchCustomerAccount,
  fetchServices,
  updateCustomerAccount,
  uploadCustomerDocument,
  verifyCustomerDocuments,
} from './customerApi.js';
import ServiceAndResumeStep from './ServiceAndResumeStep.jsx';
import CustomerDetailsStep, { getCustomerDetailsErrors } from './CustomerDetailsStep.jsx';
import DocumentUploadStep from './DocumentUploadStep.jsx';
import VerificationResultStep from './VerificationResultStep.jsx';

const STEPS = ['Service', 'Customer Input', 'Upload Documents', 'Gemini Comparison'];

export default function CustomerPortalPage() {
  const [services, setServices]           = useState({});
  const [serviceType, setServiceType]     = useState('');
  const [step, setStep]                   = useState(0);
  const [account, setAccount]             = useState(null);
  const [data, setData]                   = useState({});
  const [saving, setSaving]               = useState(false);
  const [uploadingType, setUploadingType] = useState('');
  const [verifying, setVerifying]         = useState(false);
  const [notice, setNotice]               = useState('');
  const [error, setError]                 = useState('');

  useEffect(() => {
    fetchServices()
      .then((loaded) => {
        setServices(loaded);
        setServiceType(Object.keys(loaded)[0] || '');
      })
      .catch(() => setError('Unable to load banking services from API.'));
  }, []);

  const activeService = useMemo(() => services[serviceType], [services, serviceType]);

  const handleFieldChange = (name, value) => setData((prev) => ({ ...prev, [name]: value }));

  const handleResume = async (accountId) => {
    setError(''); setNotice(''); setSaving(true);
    try {
      const loaded = await fetchCustomerAccount(accountId);
      setAccount(loaded);
      setServiceType(loaded.service_type);
      setData(loaded.entered_data || {});
      setNotice(`Loaded application ${loaded.account_id}.`);
      setStep(loaded.field_results ? 3 : loaded.documents?.length ? 2 : 1);
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Could not load that Account ID.');
    } finally { setSaving(false); }
  };

  const handleSaveDetails = async () => {
    setError(''); setNotice(''); setSaving(true);
    try {
      const saved = account
        ? await updateCustomerAccount(account.account_id, { serviceType, enteredData: data })
        : await createCustomerAccount({ serviceType, enteredData: data });
      setAccount(saved);
      setNotice(account ? 'Customer details updated.' : `Application ${saved.account_id} created.`);
      setStep(2);
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Could not save customer details.');
    } finally { setSaving(false); }
  };

  const handleUploadFile = async (type, file) => {
    if (!account) return;
    setError(''); setNotice(''); setUploadingType(type);
    try {
      const updated = await uploadCustomerDocument(account.account_id, type, file);
      setAccount(updated);
      setNotice(`${type} uploaded successfully.`);
    } catch (requestError) {
      setError(requestError.response?.data?.error || `Failed to upload ${type}.`);
    } finally { setUploadingType(''); }
  };

  const handleDeleteDocument = async (storageKey) => {
    if (!account) return;
    setError(''); setNotice('');
    try {
      const updated = await deleteCustomerDocument(account.account_id, storageKey);
      setAccount(updated);
      setNotice('Document removed.');
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Could not remove document.');
    }
  };

  const handleRunVerification = async () => {
    if (!account) return;
    setError(''); setNotice(''); setVerifying(true);
    try {
      const result = await verifyCustomerDocuments(account.account_id);
      setAccount(result.account);
      setNotice('Gemini AI document extraction & comparison completed.');
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Gemini verification failed.');
    } finally { setVerifying(false); }
  };

  const isDetailsValid = useMemo(() => {
    const errs = getCustomerDetailsErrors(data);
    return Object.keys(errs).length === 0;
  }, [data]);

  const hasMandatoryDocs = useMemo(() => {
    if (!account) return false;
    const mandatory = activeService?.requiredDocuments?.mandatory || [];
    const uploadedTypes = new Set((account.documents || []).map((d) => d.type));
    return mandatory.length > 0 && mandatory.every((type) => uploadedTypes.has(type));
  }, [account, activeService]);

  const canJumpToStep = (targetStep) => {
    if (targetStep === 0) return true;
    if (targetStep === 1) return Boolean(serviceType);
    if (targetStep === 2) return Boolean(serviceType) && Boolean(account) && isDetailsValid;
    if (targetStep === 3) return Boolean(serviceType) && Boolean(account) && isDetailsValid && hasMandatoryDocs;
    return false;
  };

  return (
    <div className="app-main" style={{ display: 'grid', gap: 20 }}>

      {/* Page header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--cust)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>
            Customer Portal
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 900 }}>KYC Application</h1>
        </div>
        {account && (
          <div className="card" style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div>
              <div className="muted" style={{ fontSize: 11, fontWeight: 700 }}>ACCOUNT ID</div>
              <div style={{ fontWeight: 800, fontSize: 15 }}>{account.account_id}</div>
            </div>
            <StatusBadge status={account.status} />
          </div>
        )}
      </div>

      <Stepper
        steps={STEPS}
        currentStep={step}
        isUnlocked={canJumpToStep}
        onSelect={(target) => {
          if (canJumpToStep(target)) {
            setStep(target);
          } else {
            setError('Please complete the current section before proceeding to the next step.');
          }
        }}
      />

      {error && (
        <div className="card card-p" style={{ background: 'var(--bad-bg)', borderColor: '#fecdd3', color: 'var(--bad)', fontWeight: 600 }}>
          {error}
        </div>
      )}
      {notice && (
        <div className="card card-p" style={{ background: 'var(--ok-bg)', borderColor: '#a7f3d0', color: 'var(--ok)', fontWeight: 600 }}>
          {notice}
        </div>
      )}

      <section className="card card-p">
        {step === 0 && (
          <ServiceAndResumeStep
            services={services}
            serviceType={serviceType}
            onSelectService={setServiceType}
            onContinue={() => setStep(1)}
            onResume={handleResume}
            loading={saving}
          />
        )}
        {step === 1 && (
          <CustomerDetailsStep
            data={data}
            onChange={handleFieldChange}
            onFillPreset={(preset) => setData(preset)}
            onBack={() => setStep(0)}
            onSaveAndContinue={handleSaveDetails}
            hasAccount={Boolean(account)}
            saving={saving}
          />
        )}
        {step === 2 && (
          <DocumentUploadStep
            service={activeService}
            account={account}
            uploadingType={uploadingType}
            onUploadFile={handleUploadFile}
            onDeleteDocument={handleDeleteDocument}
            onBack={() => setStep(1)}
            onContinue={() => setStep(3)}
          />
        )}
        {step === 3 && (
          <VerificationResultStep
            account={account}
            verifying={verifying}
            onRunVerification={handleRunVerification}
            onBackToDetails={() => setStep(1)}
            onBackToDocuments={() => setStep(2)}
          />
        )}
      </section>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  CreditCard,
  PhoneCall,
  ShieldCheck,
  User,
  Printer,
  Upload,
  Plus,
  Trash2,
  Lock,
  FileText,
  Building,
  HeartPulse,
  QrCode,
  Tag
} from 'lucide-react';
import { PatientSurveyFormData, MemberRecord, PreferredHospitalItem, EmergencyContactItem } from '../types';
import { COMPANY_CREDENTIALS } from '../data/servicesData';
import { CompanyLogo } from './CompanyLogo';
import { OfficialCompanyCard } from './OfficialCompanyCard';
import { saveSubmission, getStoredAgents } from '../utils/storage';
import { printOfficialCard } from '../utils/printCard';

interface PatientSurveyFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newMember: MemberRecord) => void;
}

export const PatientSurveyFormModal: React.FC<PatientSurveyFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [currentStep, setCurrentStep] = useState<'survey' | 'payment' | 'issued'>('survey');
  const [surveyTab, setSurveyTab] = useState<number>(1);
  const [declarationError, setDeclarationError] = useState('');

  const [formData, setFormData] = useState<PatientSurveyFormData>({
    fullName: '',
    contactNo: '',
    gender: 'Male',
    dob: '',
    fatherOrHusbandName: '',
    currentAddress: '',
    pinCode: '',
    bloodGroup: 'B+',
    aadhaarNo: '',
    height: '',
    weight: '',
    occupation: '',
    photoUrl: null,
    referredByAgentId: '',

    gallbladderStones: false,
    kidneyStones: false,
    hernia: false,
    pilesFistula: false,
    rasoliFibroid: false,
    otherCriticalIllness: false,
    specificIllnessDetails: '',

    preferredHospitals: [
      { id: 1, hospitalName: '', location: '' },
      { id: 2, hospitalName: '', location: '' },
      { id: 3, hospitalName: '', location: '' }
    ],

    insuranceType: 'cash',
    companyTpa: '',
    ayushmanCardNo: '',

    emergencyContacts: [
      { sNo: 1, name: '', contactNo: '', relationship: '', remarksVehicle: '' },
      { sNo: 2, name: '', contactNo: '', relationship: '', remarksVehicle: '' }
    ],

    declarationAgreed: false,
    declarationDate: new Date().toLocaleDateString('en-GB'),
    declarationPlace: 'Delhi',
    signatureName: '',

    paymentMethod: 'UPI',
    amount: 599
  });

  const [demoPaymentProcessing, setDemoPaymentProcessing] = useState(false);
  const [issuedMember, setIssuedMember] = useState<MemberRecord | null>(null);
  const [matchedAgentName, setMatchedAgentName] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get('ref');
      if (ref) {
        const cleanRef = ref.trim().toLowerCase();
        setFormData(prev => ({ ...prev, referredByAgentId: cleanRef }));
        const agents = getStoredAgents();
        const found = agents.find(a => a.agentId.toLowerCase() === cleanRef);
        if (found) {
          setMatchedAgentName(`${found.fullName} (${found.agentId})`);
        }
      }
    }
  }, [isOpen]);

  const handleAgentIdChange = (val: string) => {
    const clean = val.trim().toLowerCase();
    setFormData(prev => ({ ...prev, referredByAgentId: clean }));
    if (clean) {
      const agents = getStoredAgents();
      const found = agents.find(a => a.agentId.toLowerCase() === clean);
      if (found) {
        setMatchedAgentName(`${found.fullName} (${found.agentId})`);
      } else {
        setMatchedAgentName(null);
      }
    } else {
      setMatchedAgentName(null);
    }
  };

  if (!isOpen) return null;

  const handleHospitalChange = (index: number, field: keyof PreferredHospitalItem, value: string) => {
    const updated = [...formData.preferredHospitals];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, preferredHospitals: updated });
  };

  const addHospitalRow = () => {
    if (formData.preferredHospitals.length < 5) {
      setFormData({
        ...formData,
        preferredHospitals: [
          ...formData.preferredHospitals,
          { id: formData.preferredHospitals.length + 1, hospitalName: '', location: '' }
        ]
      });
    }
  };

  const removeHospitalRow = (index: number) => {
    if (formData.preferredHospitals.length > 1) {
      const updated = formData.preferredHospitals.filter((_, i) => i !== index);
      setFormData({ ...formData, preferredHospitals: updated });
    }
  };

  const handleContactChange = (index: number, field: keyof EmergencyContactItem, value: string) => {
    const updated = [...formData.emergencyContacts];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, emergencyContacts: updated });
  };

  const addContactRow = () => {
    if (formData.emergencyContacts.length < 5) {
      setFormData({
        ...formData,
        emergencyContacts: [
          ...formData.emergencyContacts,
          { sNo: formData.emergencyContacts.length + 1, name: '', contactNo: '', relationship: '', remarksVehicle: '' }
        ]
      });
    }
  };

  const removeContactRow = (index: number) => {
    if (formData.emergencyContacts.length > 1) {
      const updated = formData.emergencyContacts.filter((_, i) => i !== index);
      setFormData({ ...formData, emergencyContacts: updated });
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setFormData(prev => ({ ...prev, photoUrl: uploadEvent.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSurveySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.declarationAgreed) {
      setDeclarationError('Please read and accept the Legal Declaration before proceeding.');
      return;
    }
    setDeclarationError('');
    setCurrentStep('payment');
  };

  const handleProcessPayment = () => {
    setDemoPaymentProcessing(true);
    setTimeout(() => {
      const randomSuffix = Math.floor(100 + Math.random() * 900);
      const newCardNumber = `ADC-8783-${randomSuffix}`;
      const randomPayId = `pay_demo_${Math.random().toString(36).substring(2, 10)}`;

      const completedSurvey: PatientSurveyFormData = {
        ...formData,
        paymentStatus: 'PAID',
        paymentId: randomPayId,
        signatureName: formData.signatureName || formData.fullName
      };

      const now = new Date();
      const issueDateStr = now.toLocaleDateString('en-GB');
      const nextYear = new Date(now);
      nextYear.setFullYear(now.getFullYear() + 1);
      const validTillStr = nextYear.toLocaleDateString('en-GB');

      const newMember: MemberRecord = {
        cardNumber: newCardNumber,
        fullName: formData.fullName || 'Member',
        mobile: formData.contactNo || '+91 7290835403',
        dob: formData.dob || '01/01/1990',
        gender: formData.gender,
        preferredLocation: formData.currentAddress || 'Harsh Vihar, Delhi',
        issueDate: issueDateStr,
        validTill: validTillStr,
        status: 'ACTIVE',
        approvalStatus: 'PENDING',
        jurisdiction: 'Delhi Only',
        tier: 'All 12 MOU Facilitation Services Active',
        photoUrl: formData.photoUrl,
        paymentStatus: 'PAID',
        paymentMethod: `UPI / ${completedSurvey.paymentMethod}`,
        referredByAgentId: formData.referredByAgentId?.trim().toLowerCase() || undefined,
        surveyData: completedSurvey,
        submittedAt: new Date().toISOString()
      };

      saveSubmission(newMember);

      setIssuedMember(newMember);
      onSuccess(newMember);
      setDemoPaymentProcessing(false);
      setCurrentStep('issued');
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className={`bg-[#07111e] rounded-3xl ${currentStep === 'payment' ? 'max-w-xl' : 'max-w-4xl'} w-full max-h-[92vh] flex flex-col shadow-2xl relative border border-sky-400/35 text-slate-100 transition-all overflow-hidden`}>

        {/* Modal Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-6 h-6" />
        </button>

        {/* ================= STEP 1: PATIENT ASSISTANCE & HEALTH SURVEY FORM ================= */}
        {currentStep === 'survey' && (
          <div className="flex flex-col h-full overflow-hidden">

            {/* Form Top Header */}
            <div className="bg-[#050d1a] text-white p-4 sm:p-6 border-b border-sky-400/30 shrink-0">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left pr-8">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-white p-0.5 border border-sky-400/60 flex items-center justify-center shrink-0">
                    <CompanyLogo className="w-full h-full" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black tracking-wider uppercase text-white font-display">
                      GLOBAL CARE LINK SERVICES LLP
                    </h2>
                    <p className="text-xs sm:text-sm font-bold text-sky-300 tracking-wide">
                      PATIENT ASSISTANCE &amp; HEALTH SURVEY FORM
                    </p>
                  </div>
                </div>

                <div className="text-right hidden md:block text-[11px] font-mono text-slate-300">
                  <p><strong className="text-sky-400">LLPIN:</strong> {COMPANY_CREDENTIALS.llpin}</p>
                  <p><strong className="text-sky-400">PAN:</strong> {COMPANY_CREDENTIALS.pan} | <strong className="text-sky-400">TAN:</strong> {COMPANY_CREDENTIALS.tan}</p>
                </div>
              </div>

              {/* Progress Steps / Tabs */}
              <div className="flex items-center justify-between gap-1.5 mt-4 pt-3 border-t border-sky-400/20 overflow-x-auto text-[11px] font-semibold">
                {[
                  { id: 1, label: '1. Patient Profile' },
                  { id: 2, label: '2. Medical Survey' },
                  { id: 3, label: '3. Preferred Hospitals' },
                  { id: 4, label: '4. Health Insurance' },
                  { id: 5, label: '5. Emergency Contacts' },
                  { id: 6, label: '6. Legal Declaration' }
                ].map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSurveyTab(t.id)}
                    className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                      surveyTab === t.id
                        ? 'bg-sky-400 text-[#03070e] font-extrabold shadow-xs'
                        : 'bg-[#0b192e] text-slate-300 hover:text-white border border-sky-400/20'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSurveySubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 text-xs sm:text-sm bg-[#050b14]">

              {/* ----------------- SECTION 1: PATIENT PROFILE ----------------- */}
              {surveyTab === 1 && (
                <div className="space-y-4">
                  <div className="bg-[#091526] p-3 rounded-xl border border-sky-400/25 flex items-center justify-between">
                    <span className="font-extrabold text-white uppercase text-xs sm:text-sm flex items-center gap-2">
                      <User className="w-4 h-4 text-sky-400" />
                      <span>1. PATIENT PROFILE</span>
                    </span>
                    <span className="text-[11px] text-sky-300 font-medium">Page 1 of Survey</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sky-200 font-bold mb-1 text-xs">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        placeholder="e.g. Rahul Sharma"
                        className="w-full px-3.5 py-2.5 bg-[#091526] border border-sky-400/30 focus:border-sky-400 rounded-xl text-white placeholder-slate-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sky-200 font-bold mb-1 text-xs">
                        Contact Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.contactNo}
                        onChange={(e) => setFormData({ ...formData, contactNo: e.target.value })}
                        placeholder="+91 72908 XXXXX"
                        className="w-full px-3.5 py-2.5 bg-[#091526] border border-sky-400/30 focus:border-sky-400 rounded-xl text-white placeholder-slate-500 font-mono focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sky-200 font-bold mb-1 text-xs">
                        Gender *
                      </label>
                      <div className="flex items-center gap-3 mt-2">
                        {['Male', 'Female', 'Other'].map((g) => (
                          <label key={g} className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="radio"
                              name="gender"
                              value={g}
                              checked={formData.gender === g}
                              onChange={() => setFormData({ ...formData, gender: g as 'Male' | 'Female' | 'Other' })}
                              className="accent-sky-400"
                            />
                            <span className="text-xs text-slate-200 font-medium">{g}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sky-200 font-bold mb-1 text-xs">
                        Date of Birth *
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.dob}
                        onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                        className="w-full px-3.5 py-2 bg-[#091526] border border-sky-400/30 focus:border-sky-400 rounded-xl text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sky-200 font-bold mb-1 text-xs">
                        Blood Group *
                      </label>
                      <select
                        value={formData.bloodGroup}
                        onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                        className="w-full px-3.5 py-2 bg-[#091526] border border-sky-400/30 focus:border-sky-400 rounded-xl text-white font-mono focus:outline-none"
                      >
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                          <option key={bg} value={bg}>{bg}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sky-200 font-bold mb-1 text-xs">
                      Father&apos;s / Husband&apos;s Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fatherOrHusbandName}
                      onChange={(e) => setFormData({ ...formData, fatherOrHusbandName: e.target.value })}
                      placeholder="e.g. Mr. Ramesh Sharma"
                      className="w-full px-3.5 py-2.5 bg-[#091526] border border-sky-400/30 focus:border-sky-400 rounded-xl text-white placeholder-slate-500 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-sky-200 font-bold mb-1 text-xs">
                        Current Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.currentAddress}
                        onChange={(e) => setFormData({ ...formData, currentAddress: e.target.value })}
                        placeholder="House / Street / Colony, Harsh Vihar, Delhi"
                        className="w-full px-3.5 py-2.5 bg-[#091526] border border-sky-400/30 focus:border-sky-400 rounded-xl text-white placeholder-slate-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sky-200 font-bold mb-1 text-xs">
                        Pin Code *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.pinCode}
                        onChange={(e) => setFormData({ ...formData, pinCode: e.target.value })}
                        placeholder="110093"
                        maxLength={6}
                        className="w-full px-3.5 py-2.5 bg-[#091526] border border-sky-400/30 focus:border-sky-400 rounded-xl text-white placeholder-slate-500 font-mono focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sky-200 font-bold mb-1 text-xs">
                        Aadhaar Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.aadhaarNo}
                        onChange={(e) => setFormData({ ...formData, aadhaarNo: e.target.value })}
                        placeholder="XXXX XXXX XXXX"
                        className="w-full px-3.5 py-2 bg-[#091526] border border-sky-400/30 focus:border-sky-400 rounded-xl text-white placeholder-slate-500 font-mono focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sky-200 font-bold mb-1 text-xs">
                        Height
                      </label>
                      <input
                        type="text"
                        value={formData.height}
                        onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                        placeholder="e.g. 5'8'' or 172 cm"
                        className="w-full px-3.5 py-2 bg-[#091526] border border-sky-400/30 focus:border-sky-400 rounded-xl text-white placeholder-slate-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sky-200 font-bold mb-1 text-xs">
                        Weight
                      </label>
                      <input
                        type="text"
                        value={formData.weight}
                        onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                        placeholder="e.g. 70 kg"
                        className="w-full px-3.5 py-2 bg-[#091526] border border-sky-400/30 focus:border-sky-400 rounded-xl text-white placeholder-slate-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sky-200 font-bold mb-1 text-xs">
                        Occupation
                      </label>
                      <input
                        type="text"
                        value={formData.occupation}
                        onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                        placeholder="e.g. Business / Service"
                        className="w-full px-3.5 py-2 bg-[#091526] border border-sky-400/30 focus:border-sky-400 rounded-xl text-white placeholder-slate-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Photo Upload Area */}
                  <div className="p-3.5 bg-[#091526] rounded-2xl border border-sky-400/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-16 rounded border-2 border-dashed border-sky-400/60 bg-[#040a14] flex items-center justify-center overflow-hidden shrink-0">
                        {formData.photoUrl ? (
                          <img src={formData.photoUrl} alt="Cardholder" className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-center p-1">
                            <Upload className="w-4 h-4 text-sky-400 mx-auto" />
                            <span className="text-[8px] text-slate-400 block font-mono">35x40mm</span>
                          </div>
                        )}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white block">
                          Card Photo (35x40 mm)
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Upload a passport-size photo to display on your official healthcare card.
                        </span>
                      </div>
                    </div>

                    <label className="px-4 py-2 bg-sky-400 hover:bg-sky-300 text-[#03070e] text-xs font-black rounded-xl cursor-pointer transition-colors shadow-xs">
                      <span>{formData.photoUrl ? 'Change Photo' : 'Upload Photo'}</span>
                      <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                    </label>
                  </div>

                  {/* Referral / Agent ID Input */}
                  <div className="p-3.5 bg-[#091526] rounded-2xl border border-sky-400/25 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="w-full sm:w-auto flex-1">
                      <label className="block text-xs font-bold text-sky-200 mb-1 flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-sky-400" />
                        <span>Referral / Agent ID (If referred by an agent)</span>
                        <span className="text-[10px] text-slate-400 font-normal">(Optional)</span>
                      </label>
                      <div className="flex items-center gap-2 flex-wrap">
                        <input
                          type="text"
                          value={formData.referredByAgentId || ''}
                          onChange={(e) => handleAgentIdChange(e.target.value)}
                          placeholder="e.g. gcl001 or gcl002"
                          className="w-full sm:w-64 px-3 py-1.5 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-lg text-xs font-mono uppercase text-white placeholder-slate-500 focus:outline-none"
                        />
                        {matchedAgentName && (
                          <span className="text-[11px] text-emerald-300 font-bold bg-emerald-500/15 border border-emerald-400/40 px-2.5 py-1 rounded-md flex items-center gap-1 shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>{matchedAgentName}</span>
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400 text-right sm:max-w-[230px] shrink-0">
                      Entering an Agent ID prints the Agent ID on the issued card and credits Upto ₹200 commission upon Admin approval.
                    </span>
                  </div>

                  <div className="flex justify-end pt-3">
                    <button
                      type="button"
                      onClick={() => setSurveyTab(2)}
                      className="px-6 py-2.5 bg-sky-400 hover:bg-sky-300 text-[#03070e] font-black text-xs rounded-xl cursor-pointer"
                    >
                      Next: 2. Medical Survey →
                    </button>
                  </div>
                </div>
              )}

              {/* ----------------- SECTION 2: MEDICAL & HOSPITALIZATION SURVEY ----------------- */}
              {surveyTab === 2 && (
                <div className="space-y-4">
                  <div className="bg-[#091526] p-3 rounded-xl border border-sky-400/25 flex items-center justify-between">
                    <span className="font-extrabold text-white uppercase text-xs sm:text-sm flex items-center gap-2">
                      <HeartPulse className="w-4 h-4 text-rose-400" />
                      <span>2. MEDICAL &amp; HOSPITALIZATION SURVEY</span>
                    </span>
                    <span className="text-[11px] text-sky-300 font-medium">Check all that apply</span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    Please select any medical conditions that you or the patient have experienced previously or are currently receiving treatment for:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { key: 'gallbladderStones', label: 'Gallbladder Stones' },
                      { key: 'kidneyStones', label: 'Kidney Stones' },
                      { key: 'hernia', label: 'Hernia' },
                      { key: 'pilesFistula', label: 'Piles / Fistula' },
                      { key: 'rasoliFibroid', label: 'Fibroid / Tumor' },
                      { key: 'otherCriticalIllness', label: 'Other Critical Illness' }
                    ].map(item => (
                      <label
                        key={item.key}
                        className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                          formData[item.key as keyof PatientSurveyFormData]
                            ? 'bg-sky-500/20 border-sky-400 text-white font-bold'
                            : 'bg-[#091526] border-sky-400/20 text-slate-300 hover:border-sky-400/40'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(formData[item.key as keyof PatientSurveyFormData])}
                          onChange={(e) => setFormData({ ...formData, [item.key]: e.target.checked })}
                          className="w-4 h-4 accent-sky-400 rounded"
                        />
                        <span className="text-xs">{item.label}</span>
                      </label>
                    ))}
                  </div>

                  <div>
                    <label className="block text-sky-200 font-bold mb-1 text-xs">
                      Specific Illness or Treatment Details:
                    </label>
                    <textarea
                      rows={3}
                      value={formData.specificIllnessDetails}
                      onChange={(e) => setFormData({ ...formData, specificIllnessDetails: e.target.value })}
                      placeholder="Describe any other condition, ongoing medication, or prior surgery details..."
                      className="w-full px-3.5 py-2.5 bg-[#091526] border border-sky-400/30 focus:border-sky-400 rounded-xl text-white placeholder-slate-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex justify-between pt-3">
                    <button
                      type="button"
                      onClick={() => setSurveyTab(1)}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl cursor-pointer"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setSurveyTab(3)}
                      className="px-6 py-2.5 bg-sky-400 hover:bg-sky-300 text-[#03070e] font-black text-xs rounded-xl cursor-pointer"
                    >
                      Next: 3. Preferred Hospitals →
                    </button>
                  </div>
                </div>
              )}

              {/* ----------------- SECTION 3: PREFERRED HOSPITALS ----------------- */}
              {surveyTab === 3 && (
                <div className="space-y-4">
                  <div className="bg-[#091526] p-3 rounded-xl border border-sky-400/25 flex items-center justify-between">
                    <span className="font-extrabold text-white uppercase text-xs sm:text-sm flex items-center gap-2">
                      <Building className="w-4 h-4 text-sky-400" />
                      <span>3. PREFERRED HOSPITALS IN NEIGHBORHOOD</span>
                    </span>
                    <span className="text-[11px] text-sky-300 font-medium">Up to 5 Hospitals</span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    Please list up to 5 preferred nearby hospitals in order of priority for emergency facilitation:
                  </p>

                  <div className="space-y-3">
                    {formData.preferredHospitals.map((hosp, idx) => (
                      <div key={idx} className="flex flex-col sm:flex-row items-center gap-2 p-3 bg-[#091526] rounded-xl border border-sky-400/25">
                        <span className="w-6 h-6 rounded-full bg-sky-400 text-[#03070e] font-black text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>

                        <div className="flex-1 w-full">
                          <input
                            type="text"
                            value={hosp.hospitalName}
                            onChange={(e) => handleHospitalChange(idx, 'hospitalName', e.target.value)}
                            placeholder={`Hospital Name (Priority ${idx + 1})`}
                            className="w-full px-3 py-2 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none"
                          />
                        </div>

                        <div className="flex-1 w-full">
                          <input
                            type="text"
                            value={hosp.location}
                            onChange={(e) => handleHospitalChange(idx, 'location', e.target.value)}
                            placeholder="Area / Location (e.g. Dilshad Garden / Shahdara)"
                            className="w-full px-3 py-2 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none"
                          />
                        </div>

                        {formData.preferredHospitals.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeHospitalRow(idx)}
                            className="text-slate-400 hover:text-rose-400 p-1.5 cursor-pointer"
                            title="Remove Hospital"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {formData.preferredHospitals.length < 5 && (
                    <button
                      type="button"
                      onClick={addHospitalRow}
                      className="px-4 py-2 bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 text-xs font-bold rounded-xl border border-sky-400/35 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Another Preferred Hospital (Up to 5)</span>
                    </button>
                  )}

                  <div className="flex justify-between pt-3">
                    <button
                      type="button"
                      onClick={() => setSurveyTab(2)}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl cursor-pointer"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setSurveyTab(4)}
                      className="px-6 py-2.5 bg-sky-400 hover:bg-sky-300 text-[#03070e] font-black text-xs rounded-xl cursor-pointer"
                    >
                      Next: 4. Health Insurance →
                    </button>
                  </div>
                </div>
              )}

              {/* ----------------- SECTION 4: HEALTH INSURANCE ----------------- */}
              {surveyTab === 4 && (
                <div className="space-y-4">
                  <div className="bg-[#091526] p-3 rounded-xl border border-sky-400/25 flex items-center justify-between">
                    <span className="font-extrabold text-white uppercase text-xs sm:text-sm flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>4. HEALTH INSURANCE / CARD AVAILABILITY</span>
                    </span>
                    <span className="text-[11px] text-sky-300 font-medium">Page 2 of Survey</span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    Please select your current health insurance or government health card availability:
                  </p>

                  <div className="space-y-3">
                    <div className={`p-4 rounded-xl border transition-all ${
                      formData.insuranceType === 'private' ? 'bg-sky-500/15 border-sky-400' : 'bg-[#091526] border-sky-400/20'
                    }`}>
                      <label className="flex items-center gap-2.5 cursor-pointer font-bold text-xs sm:text-sm text-white">
                        <input
                          type="radio"
                          name="insuranceType"
                          value="private"
                          checked={formData.insuranceType === 'private'}
                          onChange={() => setFormData({ ...formData, insuranceType: 'private' })}
                          className="accent-sky-400"
                        />
                        <span>Private Health Insurance Card Holder</span>
                      </label>
                      {formData.insuranceType === 'private' && (
                        <div className="mt-3 pl-6">
                          <label className="block text-sky-200 font-semibold mb-1 text-xs">
                            Insurance Company / TPA Name:
                          </label>
                          <input
                            type="text"
                            value={formData.companyTpa}
                            onChange={(e) => setFormData({ ...formData, companyTpa: e.target.value })}
                            placeholder="e.g. Star Health / Care / HDFC Ergo / Medi Assist"
                            className="w-full px-3.5 py-2 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none"
                          />
                        </div>
                      )}
                    </div>

                    <div className={`p-4 rounded-xl border transition-all ${
                      formData.insuranceType === 'ayushman' ? 'bg-sky-500/15 border-sky-400' : 'bg-[#091526] border-sky-400/20'
                    }`}>
                      <label className="flex items-center gap-2.5 cursor-pointer font-bold text-xs sm:text-sm text-white">
                        <input
                          type="radio"
                          name="insuranceType"
                          value="ayushman"
                          checked={formData.insuranceType === 'ayushman'}
                          onChange={() => setFormData({ ...formData, insuranceType: 'ayushman' })}
                          className="accent-sky-400"
                        />
                        <span>Ayushman Bharat / State Govt. Health Card Holder</span>
                      </label>
                      {formData.insuranceType === 'ayushman' && (
                        <div className="mt-3 pl-6">
                          <label className="block text-sky-200 font-semibold mb-1 text-xs">
                            Card Number / ABHA ID:
                          </label>
                          <input
                            type="text"
                            value={formData.ayushmanCardNo}
                            onChange={(e) => setFormData({ ...formData, ayushmanCardNo: e.target.value })}
                            placeholder="e.g. AB-DEL-1234567"
                            className="w-full px-3.5 py-2 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-lg text-xs text-white placeholder-slate-500 font-mono focus:outline-none"
                          />
                        </div>
                      )}
                    </div>

                    <div className={`p-4 rounded-xl border transition-all ${
                      formData.insuranceType === 'cash' ? 'bg-sky-500/15 border-sky-400' : 'bg-[#091526] border-sky-400/20'
                    }`}>
                      <label className="flex items-center gap-2.5 cursor-pointer font-bold text-xs sm:text-sm text-white">
                        <input
                          type="radio"
                          name="insuranceType"
                          value="cash"
                          checked={formData.insuranceType === 'cash'}
                          onChange={() => setFormData({ ...formData, insuranceType: 'cash' })}
                          className="accent-sky-400"
                        />
                        <span>No Card / Cash Payment Patient</span>
                      </label>
                      <p className="text-[11px] text-slate-400 pl-6 mt-1">
                        With our card, you receive coordinated facilitation and preferential partner rates across empanelled MOU hospitals and diagnostic labs.
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-between pt-3">
                    <button
                      type="button"
                      onClick={() => setSurveyTab(3)}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl cursor-pointer"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setSurveyTab(5)}
                      className="px-6 py-2.5 bg-sky-400 hover:bg-sky-300 text-[#03070e] font-black text-xs rounded-xl cursor-pointer"
                    >
                      Next: 5. Emergency Contacts →
                    </button>
                  </div>
                </div>
              )}

              {/* ----------------- SECTION 5: EMERGENCY CONTACTS ----------------- */}
              {surveyTab === 5 && (
                <div className="space-y-4">
                  <div className="bg-[#091526] p-3 rounded-xl border border-sky-400/25 flex items-center justify-between">
                    <span className="font-extrabold text-white uppercase text-xs sm:text-sm flex items-center gap-2">
                      <PhoneCall className="w-4 h-4 text-rose-400" />
                      <span>5. EMERGENCY CONTACTS &amp; WITNESS DETAILS</span>
                    </span>
                    <span className="text-[11px] text-sky-300 font-medium">Up to 5 Contacts</span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    Please provide up to 5 family members or contacts who can be reached immediately during a medical emergency:
                  </p>

                  <div className="space-y-3">
                    {formData.emergencyContacts.map((contact, idx) => (
                      <div key={idx} className="p-3.5 bg-[#091526] rounded-xl border border-sky-400/25 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white text-xs flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-sky-400 text-[#03070e] font-mono text-[11px] flex items-center justify-center font-black">
                              {idx + 1}
                            </span>
                            <span>Contact Person #{idx + 1}</span>
                          </span>
                          {formData.emergencyContacts.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeContactRow(idx)}
                              className="text-slate-400 hover:text-rose-400 p-1 cursor-pointer"
                              title="Remove Contact"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                          <input
                            type="text"
                            required
                            value={contact.name}
                            onChange={(e) => handleContactChange(idx, 'name', e.target.value)}
                            placeholder="Full Name *"
                            className="px-3 py-2 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none"
                          />
                          <input
                            type="tel"
                            required
                            value={contact.contactNo}
                            onChange={(e) => handleContactChange(idx, 'contactNo', e.target.value)}
                            placeholder="Mobile Number *"
                            className="px-3 py-2 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-lg text-xs text-white placeholder-slate-500 font-mono focus:outline-none"
                          />
                          <input
                            type="text"
                            required
                            value={contact.relationship}
                            onChange={(e) => handleContactChange(idx, 'relationship', e.target.value)}
                            placeholder="Relationship *"
                            className="px-3 py-2 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none"
                          />
                          <input
                            type="text"
                            value={contact.remarksVehicle}
                            onChange={(e) => handleContactChange(idx, 'remarksVehicle', e.target.value)}
                            placeholder="Remarks / Vehicle (Car / Bike)"
                            className="px-3 py-2 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {formData.emergencyContacts.length < 5 && (
                    <button
                      type="button"
                      onClick={addContactRow}
                      className="px-4 py-2 bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 text-xs font-bold rounded-xl border border-sky-400/35 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Another Emergency Contact (Up to 5)</span>
                    </button>
                  )}

                  <div className="flex justify-between pt-3">
                    <button
                      type="button"
                      onClick={() => setSurveyTab(4)}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl cursor-pointer"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setSurveyTab(6)}
                      className="px-6 py-2.5 bg-sky-400 hover:bg-sky-300 text-[#03070e] font-black text-xs rounded-xl cursor-pointer"
                    >
                      Next: 6. Legal Declaration →
                    </button>
                  </div>
                </div>
              )}

              {/* ----------------- SECTION 6: LEGAL DECLARATION ----------------- */}
              {surveyTab === 6 && (
                <div className="space-y-4">
                  <div className="bg-[#091526] p-3 rounded-xl border border-sky-400/25 flex items-center justify-between">
                    <span className="font-extrabold text-white uppercase text-xs sm:text-sm flex items-center gap-2">
                      <FileText className="w-4 h-4 text-sky-400" />
                      <span>6. LEGAL DECLARATION BY APPLICANT</span>
                    </span>
                    <span className="text-[11px] text-amber-300 font-bold">Mandatory</span>
                  </div>

                  <div className="p-4 bg-[#091526] border border-sky-400/35 rounded-2xl text-xs text-slate-200 leading-relaxed space-y-2">
                    <h5 className="font-black text-sky-300 uppercase">
                      Disclaimer &amp; Applicant Consent:
                    </h5>
                    <p className="text-slate-300 text-justify">
                      &ldquo;I hereby solemnly declare that all information provided by me in this form is true, accurate, and verified to the best of my knowledge. I clearly understand that <strong className="text-white">Global Care Link Services LLP</strong> is not itself a doctor, nurse, hospital, diagnostic lab, pharmacy, or TPA. The organization operates strictly as a healthcare facilitation and referral coordination desk connecting members with licensed MOU partner hospitals, diagnostic centers, and ambulance providers. I provide my full consent for emergency hospital coordination and assistance services provided under this annual card.&rdquo;
                    </p>
                  </div>

                  <label className="flex items-start gap-3 p-3.5 bg-[#0a1d37] border-2 border-sky-400/60 rounded-xl cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={formData.declarationAgreed}
                      onChange={(e) => {
                        setFormData({ ...formData, declarationAgreed: e.target.checked });
                        if (e.target.checked) setDeclarationError('');
                      }}
                      className="w-5 h-5 accent-sky-400 rounded mt-0.5"
                    />
                    <span className="text-xs sm:text-sm font-extrabold text-white">
                      I have read, understood, and accept all terms of this legal declaration. *
                    </span>
                  </label>

                  {declarationError && (
                    <p className="text-xs text-rose-400 font-semibold">{declarationError}</p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <div>
                      <label className="block text-sky-200 font-bold mb-1 text-xs">Date</label>
                      <input
                        type="text"
                        readOnly
                        value={formData.declarationDate}
                        className="w-full px-3.5 py-2.5 bg-[#040a14] border border-sky-400/25 rounded-xl text-slate-300 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-sky-200 font-bold mb-1 text-xs">Place</label>
                      <input
                        type="text"
                        value={formData.declarationPlace}
                        onChange={(e) => setFormData({ ...formData, declarationPlace: e.target.value })}
                        placeholder="e.g. Delhi"
                        className="w-full px-3.5 py-2.5 bg-[#091526] border border-sky-400/30 rounded-xl text-white text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sky-200 font-bold mb-1 text-xs">Applicant Signature / Name</label>
                      <input
                        type="text"
                        value={formData.signatureName || formData.fullName}
                        onChange={(e) => setFormData({ ...formData, signatureName: e.target.value })}
                        placeholder="Type Full Name as Digital Signature"
                        className="w-full px-3.5 py-2.5 bg-[#091526] border border-sky-400/30 rounded-xl text-white font-bold text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Pricing summary */}
                  <div className="p-4 bg-[#0a1d37] text-white rounded-2xl border border-sky-400/45 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-sky-300 font-bold uppercase tracking-wider block">
                        Annual Healthcare Facilitation Fee
                      </span>
                      <span className="text-2xl font-black text-white font-display font-mono">
                        ₹599 / Year
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-200 block">
                        Includes Official Health Card + All 12 Services
                      </span>
                      <span className="text-[11px] text-sky-300 font-mono">
                        Capped Liability: ₹599 · Jurisdiction: Delhi Only
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between pt-3">
                    <button
                      type="button"
                      onClick={() => setSurveyTab(5)}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl cursor-pointer"
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      disabled={!formData.declarationAgreed}
                      className="px-8 py-3.5 bg-sky-400 hover:bg-sky-300 text-[#03070e] font-black text-sm rounded-xl transition-all shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <Lock className="w-4 h-4" />
                      <span>Proceed to Payment (₹599) →</span>
                    </button>
                  </div>
                </div>
              )}

            </form>

          </div>
        )}

        {/* ================= STEP 2: PAYMENT CONFIRMATION ================= */}
        {currentStep === 'payment' && (
          <div className="p-6 sm:p-8 flex flex-col h-full overflow-y-auto bg-[#07111e] text-slate-100">

            <div className="mb-6 flex items-start justify-between gap-4 pr-8">
              <div>
                <span className="text-xs font-mono font-bold text-sky-300 bg-sky-500/15 px-2.5 py-0.5 rounded border border-sky-400/30 uppercase tracking-wider inline-block mb-1">
                  Step 2 of 2 · Enrollment Checkout
                </span>
                <h3 className="text-2xl font-black text-white font-display">
                  Complete Payment of ₹599
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Your official card will be generated immediately and queued for Admin approval.
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-white p-0.5 border border-sky-400/60 flex items-center justify-center shrink-0">
                <CompanyLogo className="w-full h-full" />
              </div>
            </div>

            <div className="bg-[#040a14] p-4 rounded-2xl border border-sky-400/25 space-y-2 text-xs mb-6">
              <div className="flex justify-between">
                <span className="text-slate-400">Applicant Name:</span>
                <span className="font-bold text-white">{formData.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Mobile Number:</span>
                <span className="font-mono font-semibold text-white">{formData.contactNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Plan:</span>
                <span className="font-semibold text-sky-200">Annual Healthcare Facilitation Card (365 Days)</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-sky-400/20 text-sm">
                <span className="font-extrabold text-white">Total Payable Amount:</span>
                <span className="font-black text-sky-300 font-mono">₹599.00</span>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <label className="block text-xs font-bold text-sky-200 uppercase">
                Select Payment Mode:
              </label>

              {[
                { id: 'UPI', label: 'UPI (GPay, PhonePe, Paytm, BHIM)', icon: QrCode, badge: 'Instant Activation' },
                { id: 'CARD', label: 'Debit / Credit Card (Visa, RuPay, MasterCard)', icon: CreditCard },
                { id: 'NETBANKING', label: 'Net Banking (All Major Indian Banks)', icon: Building }
              ].map((m) => (
                <label
                  key={m.id}
                  className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                    formData.paymentMethod === m.id
                      ? 'border-sky-400 bg-sky-500/15'
                      : 'border-sky-400/20 hover:border-sky-400/40 bg-[#040a14]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <m.icon className="w-5 h-5 text-sky-400" />
                    <div>
                      <span className="text-xs sm:text-sm font-bold text-white block">{m.label}</span>
                      {m.badge && <span className="text-[10px] text-emerald-400 font-semibold">{m.badge}</span>}
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={m.id}
                    checked={formData.paymentMethod === m.id}
                    onChange={() => setFormData({ ...formData, paymentMethod: m.id as 'UPI' | 'QR' | 'CARD' | 'NETBANKING' })}
                    className="accent-sky-400"
                  />
                </label>
              ))}
            </div>

            {formData.paymentMethod === 'UPI' && (
              <div className="bg-[#040a14] p-4 rounded-2xl border border-sky-400/25 text-center space-y-2 mb-6">
                <span className="text-[11px] font-bold text-sky-200 uppercase">Scan &amp; Pay via any UPI App</span>
                <div className="w-36 h-36 mx-auto bg-white p-2 rounded-xl border border-sky-400/40 flex items-center justify-center">
                  <div className="w-full h-full bg-[#071933] rounded-lg p-2 flex flex-col items-center justify-center text-sky-300 text-center">
                    <QrCode className="w-16 h-16 text-sky-300" />
                    <span className="text-[9px] font-mono text-white mt-1">UPI: 7290835403@gcl</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  Click &ldquo;Confirm &amp; Generate Card&rdquo; below to issue your card immediately and submit it for Admin approval.
                </p>
              </div>
            )}

            <div className="flex gap-3 mt-4 pt-2">
              <button
                type="button"
                onClick={() => setCurrentStep('survey')}
                className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl cursor-pointer"
              >
                Back to Form
              </button>

              <button
                type="button"
                disabled={demoPaymentProcessing}
                onClick={handleProcessPayment}
                className="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm rounded-xl transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {demoPaymentProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Generating Official Card...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm ₹599 &amp; Generate Card</span>
                  </>
                )}
              </button>
            </div>

          </div>
        )}

        {/* ================= STEP 3: CARD ISSUED & PRINTABLE ================= */}
        {currentStep === 'issued' && issuedMember && (
          <div className="p-6 sm:p-8 flex flex-col h-full overflow-y-auto space-y-5 text-center bg-[#07111e] text-slate-100">

            <div className="w-14 h-14 bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-sky-300 bg-sky-500/15 px-3 py-1 rounded-full border border-sky-400/30">
                Card Generated · Reference ID: {issuedMember.surveyData?.paymentId}
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-white mt-2 font-display">
                Official Healthcare Card Issued Successfully!
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto mt-1">
                All patient survey details have been saved and sent to the Admin Panel for verification and approval.
              </p>
            </div>

            {/* THE EXACT OFFICIAL BLUE CARD AS ISSUED */}
            <div className="my-2 max-w-3xl mx-auto w-full text-left">
              <OfficialCompanyCard
                id="official-issued-card"
                data={{
                  cardNumber: issuedMember.cardNumber,
                  customerName: issuedMember.fullName,
                  customerMobile: issuedMember.mobile,
                  dateOfIssue: issuedMember.issueDate,
                  validity: issuedMember.validTill,
                  photoUrl: issuedMember.photoUrl,
                  agentId: issuedMember.referredByAgentId || issuedMember.surveyData?.referredByAgentId || 'gcl001',
                  approvalStatus: issuedMember.approvalStatus || 'PENDING'
                }}
              />
            </div>

            {/* Submissions Details Summary */}
            <div className="p-4 bg-[#040a14] rounded-2xl border border-sky-400/25 text-left text-xs max-w-3xl mx-auto w-full space-y-2">
              <span className="font-bold text-sky-300 block border-b border-sky-400/20 pb-1">
                Recorded Patient Survey Summary:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <span className="text-slate-400 block">Father / Husband:</span>
                  <span className="font-bold text-white">{issuedMember.surveyData?.fatherOrHusbandName || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Aadhaar No:</span>
                  <span className="font-mono font-bold text-white">{issuedMember.surveyData?.aadhaarNo || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Blood Group:</span>
                  <span className="font-bold text-sky-300">{issuedMember.surveyData?.bloodGroup}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Insurance:</span>
                  <span className="font-bold text-white uppercase">{issuedMember.surveyData?.insuranceType}</span>
                </div>
              </div>
            </div>

            {/* Print & Action Controls */}
            <div className="flex flex-wrap gap-3 max-w-3xl mx-auto w-full pt-2">
              <button
                type="button"
                onClick={() => printOfficialCard('official-issued-card')}
                className="flex-1 min-w-[200px] py-3.5 bg-[#0a2347] hover:bg-[#0f3161] border border-[#d4af37] text-[#ffd966] font-black text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Blue Card</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-w-[200px] py-3.5 bg-sky-400 hover:bg-sky-300 text-[#03070e] font-black text-xs sm:text-sm rounded-xl cursor-pointer shadow-md"
              >
                Close &amp; Return to Website
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

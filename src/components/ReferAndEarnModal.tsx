import React, { useState, useEffect } from 'react';
import {
  X,
  Share2,
  Copy,
  Check,
  UserCheck,
  Award,
  TrendingUp,
  Smartphone,
  Search,
  Printer,
  ShieldCheck,
  Sparkles,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { AgentRecord } from '../types';
import {
  getStoredAgents,
  saveAgent,
  generateNextAgentId,
  getStoredSubmissions
} from '../utils/storage';
import { printDocumentById } from '../utils/printCard';
import { CompanyLogo } from './CompanyLogo';

interface ReferAndEarnModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAgent?: (agentId: string) => void;
}

export const ReferAndEarnModal: React.FC<ReferAndEarnModalProps> = ({
  isOpen,
  onClose,
  onSelectAgent
}) => {
  const [activeTab, setActiveTab] = useState<'register' | 'dashboard' | 'info'>('register');
  const [copySuccess, setCopySuccess] = useState(false);

  // Registration Form State
  const [regForm, setRegForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    upiId: '',
    city: 'North East Delhi',
    address: ''
  });

  // Existing Agent Lookup State
  const [lookupQuery, setLookupQuery] = useState('');
  const [currentAgent, setCurrentAgent] = useState<AgentRecord | null>(null);
  const [lookupError, setLookupError] = useState('');

  useEffect(() => {
    const handleAgentUpdate = () => {
      if (currentAgent) {
        const fresh = getStoredAgents().find(a => a.agentId === currentAgent.agentId);
        if (fresh) {
          setCurrentAgent(fresh);
        }
      }
    };

    window.addEventListener('globalcarelink:agent_updated', handleAgentUpdate);
    window.addEventListener('globalcarelink:new_submission', handleAgentUpdate);
    window.addEventListener('storage', handleAgentUpdate);

    return () => {
      window.removeEventListener('globalcarelink:agent_updated', handleAgentUpdate);
      window.removeEventListener('globalcarelink:new_submission', handleAgentUpdate);
      window.removeEventListener('storage', handleAgentUpdate);
    };
  }, [isOpen, currentAgent]);

  if (!isOpen) return null;

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const assignedId = generateNextAgentId();

    const newAgent: AgentRecord = {
      agentId: assignedId,
      fullName: regForm.fullName.trim(),
      mobile: regForm.mobile.trim(),
      email: regForm.email.trim() || `${assignedId}@globalcarelinkllp.com`,
      upiId: regForm.upiId.trim(),
      city: regForm.city.trim(),
      address: regForm.address.trim(),
      createdAt: new Date().toISOString(),
      totalReferrals: 0,
      totalEarnings: 0,
      commissionPerCard: 200,
      status: 'ACTIVE',
      payoutStatus: 'PENDING',
      referredCards: []
    };

    saveAgent(newAgent);
    setCurrentAgent(newAgent);
    setActiveTab('dashboard');
    if (onSelectAgent) {
      onSelectAgent(newAgent.agentId);
    }
  };

  const handleLookupAgent = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    const query = lookupQuery.trim().toLowerCase();
    const agents = getStoredAgents();
    const found = agents.find(
      a => a.agentId.toLowerCase() === query || a.mobile.replace(/\s+/g, '').includes(query.replace(/\s+/g, ''))
    );

    if (found) {
      setCurrentAgent(found);
      setLookupError('');
    } else {
      setLookupError('No agent found. Please enter a valid Agent ID (e.g. gcl001) or registered mobile number.');
    }
  };

  const getReferralUrl = (agentId: string) => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.origin + window.location.pathname);
      url.searchParams.set('ref', agentId);
      return url.toString();
    }
    return `https://www.globalcarelinkllp.com/?ref=${agentId}`;
  };

  const handleCopyLink = (agentId: string) => {
    const url = getReferralUrl(agentId);
    navigator.clipboard.writeText(url);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const getWhatsAppShareUrl = (agent: AgentRecord) => {
    const url = getReferralUrl(agent.agentId);
    const message = `*GLOBAL CARE LINK SERVICES LLP*\n\nGet 12 essential healthcare facilitation services (Doctor Appointment, Lab Test, Taxi/Ambulance, Admission Support, Attendant Food & more) for just Rs 599/year.\n\nMy Agent Referral Code: *${agent.agentId}*\n\nApply instantly using this link:\n${url}\n\nWebsite: www.globalcarelinkllp.com\nHelpline: +91 7290835403`;
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#07111e] rounded-3xl max-w-4xl w-full max-h-[94vh] flex flex-col shadow-2xl relative border border-sky-400/35 overflow-hidden text-slate-100">

        {/* Header */}
        <div className="bg-[#050d1a] text-white p-4 sm:p-6 border-b border-sky-400/30 flex items-center justify-between gap-4 shrink-0 relative overflow-hidden">
          <div className="flex items-center gap-3.5 relative z-10">
            <div className="w-12 h-12 rounded-full bg-white p-0.5 border border-sky-400/60 flex items-center justify-center shrink-0 shadow-md">
              <CompanyLogo className="w-full h-full" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono font-bold text-sky-400 uppercase tracking-wider">
                  Refer &amp; Earn Partner Program
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  Upto ₹200 Commission / Card
                </span>
                <span className="bg-sky-400/20 text-sky-200 border border-sky-400/30 text-[10px] font-semibold px-2 py-0.5 rounded-md">
                  Official Partner Portal
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white font-display mt-0.5">
                Become an Agent Partner &amp; Earn Upto ₹200 Per Referral
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer shrink-0 relative z-10"
            title="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-[#0a1628] border-b border-sky-400/20 px-4 sm:px-6 flex items-center gap-2 overflow-x-auto text-xs font-bold shrink-0">
          <button
            onClick={() => setActiveTab('register')}
            className={`py-3 px-4 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'register'
                ? 'border-sky-400 text-white bg-[#0e2038] font-extrabold'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <UserCheck className="w-4 h-4 text-sky-400" />
            <span>1. Agent Registration</span>
          </button>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`py-3 px-4 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'dashboard'
                ? 'border-sky-400 text-white bg-[#0e2038] font-extrabold'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <TrendingUp className="w-4 h-4 text-sky-400" />
            <span>2. Agent Dashboard &amp; Earnings</span>
          </button>

          <button
            onClick={() => setActiveTab('info')}
            className={`py-3 px-4 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'info'
                ? 'border-sky-400 text-white bg-[#0e2038] font-extrabold'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Award className="w-4 h-4 text-sky-400" />
            <span>3. How It Works &amp; Commission Rules</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#050b14] text-slate-100">

          {/* ================= TAB 1: REGISTER AS AGENT ================= */}
          {activeTab === 'register' && (
            <div className="max-w-2xl mx-auto space-y-6">

              {/* Highlight Banner */}
              <div className="p-4 rounded-2xl bg-[#0a1d37] text-white border border-sky-400/40 shadow-md flex items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold text-sky-300 block">
                    Official Partner Program
                  </span>
                  <h3 className="text-lg font-black text-white tracking-wide font-display">
                    Instant Agent Enrollment
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Your official Agent ID is issued upon registration and printed on every healthcare card created via your referral.
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs text-slate-300 block">Commission Per Card</span>
                  <span className="text-2xl font-black text-emerald-400 font-mono">Upto ₹200</span>
                  <span className="text-[10px] text-slate-400 block">Direct to UPI / Bank</span>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleRegisterSubmit} className="bg-[#091526] p-6 rounded-2xl border border-sky-400/25 shadow-sm space-y-4">
                <h4 className="text-base font-extrabold text-white flex items-center gap-2 font-display">
                  <UserCheck className="w-5 h-5 text-sky-400" />
                  <span>Agent Partner Enrollment Form</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-sky-200 mb-1">
                      Agent Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={regForm.fullName}
                      onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                      placeholder="e.g. Sunil Verma"
                      className="w-full px-3.5 py-2.5 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-sky-200 mb-1">
                      Mobile Number (WhatsApp) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={regForm.mobile}
                      onChange={(e) => setRegForm({ ...regForm, mobile: e.target.value })}
                      placeholder="+91 98102 34567"
                      className="w-full px-3.5 py-2.5 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-sky-200 mb-1">
                      UPI ID (For Commission Payout) *
                    </label>
                    <input
                      type="text"
                      required
                      value={regForm.upiId}
                      onChange={(e) => setRegForm({ ...regForm, upiId: e.target.value })}
                      placeholder="e.g. 9810234567@paytm / name@oksbi"
                      className="w-full px-3.5 py-2.5 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none font-mono"
                    />
                    <span className="text-[10px] text-slate-400 mt-0.5 block">
                      Enter your Google Pay, PhonePe, Paytm, or BHIM UPI ID.
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-sky-200 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                      placeholder="e.g. agent@gmail.com"
                      className="w-full px-3.5 py-2.5 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-sky-200 mb-1">
                      City / District *
                    </label>
                    <input
                      type="text"
                      required
                      value={regForm.city}
                      onChange={(e) => setRegForm({ ...regForm, city: e.target.value })}
                      placeholder="e.g. Harsh Vihar, North East Delhi"
                      className="w-full px-3.5 py-2.5 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-sky-200 mb-1">
                      Full Address
                    </label>
                    <input
                      type="text"
                      value={regForm.address}
                      onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                      placeholder="e.g. Gali No. 21, Harsh Vihar, Delhi - 110093"
                      className="w-full px-3.5 py-2.5 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="p-3 bg-sky-950/60 border border-sky-400/30 rounded-xl text-xs text-sky-100 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span>
                    After registration, your official Agent ID will be issued immediately. For every ₹599 card issued using your referral and approved by Admin, Upto ₹200 commission is credited to your account and your Agent ID is printed on the card.
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-sky-400 hover:bg-sky-300 text-[#03070e] font-black text-sm rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Register as Agent &amp; Get Referral Code</span>
                </button>
              </form>

            </div>
          )}

          {/* ================= TAB 2: AGENT DASHBOARD & EARNINGS ================= */}
          {activeTab === 'dashboard' && (
            <div className="max-w-3xl mx-auto space-y-6">

              {!currentAgent && (
                <div className="bg-[#091526] p-6 rounded-2xl border border-sky-400/25 shadow-sm text-center">
                  <h4 className="text-base font-extrabold text-white mb-1 font-display">
                    Agent Login (Check Your Referrals &amp; Earnings)
                  </h4>
                  <p className="text-xs text-slate-300 mb-4">
                    Enter your Agent ID or registered mobile number to access your dashboard:
                  </p>

                  <form onSubmit={handleLookupAgent} className="flex gap-2 max-w-md mx-auto">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        value={lookupQuery}
                        onChange={(e) => setLookupQuery(e.target.value)}
                        placeholder="Enter Agent ID or Mobile Number..."
                        className="w-full pl-10 pr-3.5 py-2.5 bg-[#040a14] border border-sky-400/30 focus:border-sky-400 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none font-mono"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-sky-400 hover:bg-sky-300 text-[#03070e] font-black text-xs sm:text-sm rounded-xl transition-colors cursor-pointer shrink-0"
                    >
                      Search
                    </button>
                  </form>

                  {lookupError && (
                    <p className="text-xs text-rose-400 mt-3 font-semibold">
                      {lookupError}
                    </p>
                  )}

                  {/* Quick sample chips */}
                  <div className="mt-4 pt-4 border-t border-sky-400/15 flex items-center justify-center gap-2 flex-wrap text-xs">
                    <span className="text-slate-400 text-[11px]">Check Demo Agents:</span>
                    <button
                      type="button"
                      onClick={() => {
                        setLookupQuery('gcl001');
                        const agents = getStoredAgents();
                        const found = agents.find(a => a.agentId === 'gcl001');
                        if (found) setCurrentAgent(found);
                      }}
                      className="px-2.5 py-1 bg-sky-500/15 text-sky-300 border border-sky-400/30 rounded-lg font-mono hover:bg-sky-500/25 cursor-pointer"
                    >
                      gcl001 (Sunil Verma)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLookupQuery('gcl002');
                        const agents = getStoredAgents();
                        const found = agents.find(a => a.agentId === 'gcl002');
                        if (found) setCurrentAgent(found);
                      }}
                      className="px-2.5 py-1 bg-sky-500/15 text-sky-300 border border-sky-400/30 rounded-lg font-mono hover:bg-sky-500/25 cursor-pointer"
                    >
                      gcl002 (Pooja Sharma)
                    </button>
                  </div>
                </div>
              )}

              {currentAgent && (
                <div className="space-y-6">

                  {/* Top Bar with Agent Switcher */}
                  <div className="flex items-center justify-between gap-3 bg-[#091526] p-4 rounded-2xl border border-sky-400/25">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center font-black font-mono text-base border border-sky-400/50 shrink-0">
                        {currentAgent.agentId.toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-extrabold text-white">
                            {currentAgent.fullName}
                          </h3>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                            {currentAgent.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 font-mono">
                          ID: <strong className="text-sky-300">{currentAgent.agentId}</strong> · Phone: {currentAgent.mobile} · UPI: {currentAgent.upiId}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => setCurrentAgent(null)}
                      className="text-xs text-sky-300 hover:text-white underline cursor-pointer shrink-0"
                    >
                      Switch Agent
                    </button>
                  </div>

                  {/* Commission & Approval Rule Banner */}
                  <div className="p-4 bg-amber-950/40 border border-amber-400/40 rounded-2xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div className="text-xs text-amber-100 leading-relaxed">
                      <strong className="font-extrabold text-amber-300 block mb-0.5">
                        Agent Commission Policy (Admin Verification &amp; Approval Rule):
                      </strong>
                      When a customer generates a card via your referral link, the card is issued immediately and sent to Admin for verification. Your <strong>Upto ₹200 commission</strong> is credited to Confirmed Earnings only after Admin <strong>Approves</strong> the card. While awaiting review, the commission appears as On Hold.
                    </div>
                  </div>

                  {/* 4 Metric Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                    <div className="bg-[#091526] p-4 sm:p-5 rounded-2xl border border-sky-400/25">
                      <span className="text-[11px] text-slate-400 font-bold block mb-1">Total Referrals</span>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl sm:text-3xl font-black text-white font-mono">{currentAgent.totalReferrals || 0}</span>
                        <span className="text-xs text-slate-400 font-bold">Cards</span>
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 block">Total Applications</span>
                    </div>

                    <div className="bg-[#091526] p-4 sm:p-5 rounded-2xl border border-emerald-400/35">
                      <span className="text-[11px] text-emerald-300 font-bold block mb-1">Approved Cards</span>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono">{currentAgent.approvedReferrals || 0}</span>
                        <span className="text-xs text-emerald-300 font-bold">Cards</span>
                      </div>
                      <span className="text-[10px] text-emerald-300/80 font-semibold mt-1 block">Approved by Admin</span>
                    </div>

                    <div className="bg-[#091526] p-4 sm:p-5 rounded-2xl border border-sky-400/40">
                      <span className="text-[11px] text-sky-300 font-bold block mb-1">Confirmed Earnings</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl sm:text-3xl font-black text-sky-300 font-mono">₹{currentAgent.totalEarnings || 0}</span>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-bold mt-1 block">Released / Withdrawable</span>
                    </div>

                    <div className="bg-[#091526] p-4 sm:p-5 rounded-2xl border border-amber-400/35">
                      <span className="text-[11px] text-amber-300 font-bold block mb-1">Commission On Hold</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">₹{currentAgent.pendingCommission || 0}</span>
                      </div>
                      <span className="text-[10px] text-amber-300/80 mt-1 block font-semibold">Pending Admin Approval</span>
                    </div>
                  </div>

                  {/* Shareable Referral Link Box */}
                  <div className="bg-[#0a1d37] p-5 rounded-2xl border border-sky-400/40 text-white shadow-md">
                    <div className="flex items-center gap-2 mb-2">
                      <Share2 className="w-4 h-4 text-sky-400" />
                      <h4 className="text-sm font-bold text-sky-300">
                        Your Personal Share &amp; Earn Link
                      </h4>
                    </div>
                    <p className="text-xs text-slate-300 mb-3">
                      Share this link with friends, family, or social contacts. When anyone enrolls through this link, your Agent ID (<strong className="text-sky-300">{currentAgent.agentId}</strong>) is automatically applied:
                    </p>

                    <div className="flex flex-col sm:flex-row items-stretch gap-2">
                      <input
                        type="text"
                        readOnly
                        value={getReferralUrl(currentAgent.agentId)}
                        className="flex-1 px-3.5 py-2.5 bg-[#040a14] border border-sky-400/40 rounded-xl text-white font-mono text-xs focus:outline-none"
                      />

                      <button
                        onClick={() => handleCopyLink(currentAgent.agentId)}
                        className="px-4 py-2.5 bg-sky-400 hover:bg-sky-300 text-[#03070e] font-black text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                      >
                        {copySuccess ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        <span>{copySuccess ? 'Copied' : 'Copy Link'}</span>
                      </button>

                      <a
                        href={getWhatsAppShareUrl(currentAgent)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                      >
                        <Smartphone className="w-4 h-4" />
                        <span>Share on WhatsApp</span>
                      </a>
                    </div>
                  </div>

                  {/* Referred Cards List */}
                  <div className="bg-[#091526] p-5 rounded-2xl border border-sky-400/25">
                    <h4 className="text-sm font-extrabold text-white mb-3 flex items-center justify-between">
                      <span>Cards Referred by You ({currentAgent.referredCards?.length || 0})</span>
                      <span className="text-xs font-normal text-sky-300">Each Approved Card = Upto ₹200</span>
                    </h4>

                    {(!currentAgent.referredCards || currentAgent.referredCards.length === 0) ? (
                      <div className="text-center py-8 text-slate-400 text-xs">
                        No cards have been issued using this Agent ID yet. Share your link above to start earning.
                      </div>
                    ) : (
                      <div className="divide-y divide-sky-400/15 text-xs">
                        {(() => {
                          const allSubs = getStoredSubmissions();
                          return currentAgent.referredCards.map((cardNo, idx) => {
                            const sub = allSubs.find(s => s.cardNumber === cardNo);
                            const status = sub?.approvalStatus || 'PENDING';
                            const applicantName = sub?.fullName || '';

                            return (
                              <div key={cardNo} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <span className="w-6 h-6 rounded-full bg-sky-500/20 text-sky-300 font-bold flex items-center justify-center text-[10px] shrink-0">
                                    {idx + 1}
                                  </span>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <strong className="font-mono text-white text-xs">{cardNo}</strong>
                                      {applicantName && (
                                        <span className="text-slate-300 font-medium text-xs">· {applicantName}</span>
                                      )}
                                    </div>

                                    <div className="mt-1 flex items-center gap-1.5">
                                      {status === 'APPROVED' && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-400/40">
                                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                          <span>Approved by Admin</span>
                                        </span>
                                      )}
                                      {status === 'PENDING' && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-300 font-bold border border-amber-400/40">
                                          <Clock className="w-3 h-3 text-amber-400" />
                                          <span>Admin Verification Pending</span>
                                        </span>
                                      )}
                                      {status === 'DECLINED' && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-300 font-bold border border-rose-400/40">
                                          <XCircle className="w-3 h-3 text-rose-400" />
                                          <span>Declined by Admin</span>
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <div className="text-left sm:text-right pl-8 sm:pl-0">
                                  {status === 'APPROVED' && (
                                    <>
                                      <span className="font-black text-emerald-400 text-sm block font-mono">+₹200 Credited</span>
                                      <span className="text-[10px] text-emerald-300 font-semibold">Added to Earnings</span>
                                    </>
                                  )}
                                  {status === 'PENDING' && (
                                    <>
                                      <span className="font-bold text-amber-400 text-xs block font-mono">₹200 On Hold</span>
                                      <span className="text-[10px] text-slate-400">Credited after Admin approval</span>
                                    </>
                                  )}
                                  {status === 'DECLINED' && (
                                    <>
                                      <span className="font-semibold text-rose-400 text-xs block font-mono">₹0 Not Credited</span>
                                      <span className="text-[10px] text-slate-400">Card Declined</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    )}
                  </div>

                  {/* Digital Agent ID Card */}
                  <div className="bg-[#091526] p-5 rounded-2xl border border-sky-400/25">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-extrabold text-white">
                        Official Digital Agent ID Card
                      </h4>
                      <button
                        onClick={() => printDocumentById('agent-digital-id-card')}
                        className="px-3 py-1.5 bg-sky-400 hover:bg-sky-300 text-[#03070e] text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print ID Card</span>
                      </button>
                    </div>

                    <div
                      id="agent-digital-id-card"
                      className="max-w-md mx-auto rounded-2xl bg-[#071933] border-2 border-[#d4af37] text-white p-5 shadow-lg relative overflow-hidden"
                      style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
                    >
                      <div className="flex items-center justify-between border-b border-[#d4af37]/40 pb-3 mb-3">
                        <div className="flex items-center gap-2.5">
                          <CompanyLogo className="w-8 h-8" />
                          <div>
                            <span className="text-xs font-black tracking-tight text-white block">GLOBAL CARE LINK</span>
                            <span className="text-[9px] text-[#ffd966] font-bold uppercase tracking-wider block">SERVICES LLP</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono bg-[#ffd966] text-[#071933] font-black px-2 py-0.5 rounded">
                          AUTHORIZED AGENT
                        </span>
                      </div>

                      <div className="flex items-center gap-4 my-2">
                        <div className="w-16 h-20 rounded-xl bg-[#0d274c] border border-[#d4af37]/60 flex flex-col items-center justify-center text-slate-300 shrink-0">
                          <UserCheck className="w-8 h-8 text-[#ffd966] mb-1" />
                          <span className="text-[9px]">Agent ID</span>
                        </div>
                        <div className="space-y-1 text-xs">
                          <div>
                            <span className="text-slate-400 text-[10px] block">Agent ID:</span>
                            <strong className="text-base text-[#ffd966] font-mono font-black">{currentAgent.agentId}</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 text-[10px] block">Agent Name:</span>
                            <strong className="text-white text-sm">{currentAgent.fullName}</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 text-[10px] block">Location:</span>
                            <span className="text-slate-200">{currentAgent.city}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-700/80 text-[9px] text-slate-300 flex items-center justify-between font-mono">
                        <span>LLPIN: ADC-8783 · Delhi Only</span>
                        <span>Helpline: +91 7290835403</span>
                      </div>
                    </div>
                  </div>

                </div>
              )}

            </div>
          )}

          {/* ================= TAB 3: PROGRAM INFO & HOW IT WORKS ================= */}
          {activeTab === 'info' && (
            <div className="max-w-2xl mx-auto space-y-6">

              <div className="bg-[#091526] p-6 rounded-2xl border border-sky-400/25 shadow-sm space-y-4">
                <h4 className="text-lg font-black text-white font-display">
                  How the Refer &amp; Earn Program Works
                </h4>

                <div className="space-y-3 text-xs sm:text-sm text-slate-300">
                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#050d1a] border border-sky-400/20">
                    <span className="w-6 h-6 rounded-full bg-sky-400 text-[#03070e] font-black flex items-center justify-center text-xs shrink-0">
                      1
                    </span>
                    <div>
                      <strong className="text-white block font-bold">Free Agent Registration</strong>
                      <span>Enroll as an official partner with your name, mobile number, and UPI ID. You will receive your unique Agent ID immediately upon registration.</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#050d1a] border border-sky-400/20">
                    <span className="w-6 h-6 rounded-full bg-sky-400 text-[#03070e] font-black flex items-center justify-center text-xs shrink-0">
                      2
                    </span>
                    <div>
                      <strong className="text-white block font-bold">Share Your Referral Link or Agent ID</strong>
                      <span>Share your personal referral link with friends, neighbors, and contacts. Whenever someone applies through your link, your Agent ID is linked automatically.</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#050d1a] border border-sky-400/20">
                    <span className="w-6 h-6 rounded-full bg-sky-400 text-[#03070e] font-black flex items-center justify-center text-xs shrink-0">
                      3
                    </span>
                    <div>
                      <strong className="text-white block font-bold">Earn Upto ₹200 Per Approved Card</strong>
                      <span>Once a customer completes the ₹599 healthcare card enrollment and Admin verifies and approves the card, Upto ₹200 commission is credited directly to your dashboard for UPI payout.</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#050d1a] border border-sky-400/20">
                    <span className="w-6 h-6 rounded-full bg-sky-400 text-[#03070e] font-black flex items-center justify-center text-xs shrink-0">
                      4
                    </span>
                    <div>
                      <strong className="text-white block font-bold">100% Transparent Live Tracking</strong>
                      <span>Every referral, card number, approval status, and commission payout is transparently tracked in both the Agent Dashboard and Company Admin Panel.</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-sky-400/20 text-center">
                  <button
                    onClick={() => setActiveTab('register')}
                    className="px-6 py-3 bg-sky-400 hover:bg-sky-300 text-[#03070e] font-black text-xs sm:text-sm rounded-xl transition-colors cursor-pointer"
                  >
                    Register Now &amp; Start Earning
                  </button>
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import {
  X,
  Search,
  Download,
  Printer,
  FileText,
  Eye,
  EyeOff,
  Trash2,
  Shield,
  IdCard,
  AlertCircle,
  Lock,
  Mail,
  KeyRound,
  LogOut,
  CheckCircle2,
  ShieldCheck,
  Users,
  Activity,
  TrendingUp,
  Check,
  RefreshCw,
  Plus,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import { MemberRecord, AgentRecord, ActivityLogItem } from '../types';
import {
  exportSubmissionsToCSV,
  deleteSubmission,
  getStoredAgents,
  saveAgent,
  generateNextAgentId,
  exportAgentsToCSV,
  getStoredActivities,
  exportActivitiesToCSV,
  approveCardSubmission,
  declineCardSubmission
} from '../utils/storage';
import { printOfficialCard, printDocumentById } from '../utils/printCard';
import { CompanyLogo } from './CompanyLogo';
import { OfficialCompanyCard } from './OfficialCompanyCard';

// SECURE ADMIN CREDENTIALS
const ADMIN_EMAIL = 'info@angelbuddycarellp.com';
const ADMIN_PASSWORD = 'Hari@12345';

interface AdminSubmissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  submissions: MemberRecord[];
  onRefresh: () => void;
}

export const AdminSubmissionsModal: React.FC<AdminSubmissionsModalProps> = ({
  isOpen,
  onClose,
  submissions,
  onRefresh
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('gcl_admin_authenticated') === 'true';
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [adminTab, setAdminTab] = useState<'submissions' | 'agents' | 'activities' | 'analytics'>('submissions');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<MemberRecord | null>(null);
  const [activeView, setActiveView] = useState<'list' | 'surveyDoc' | 'cardView'>('list');
  const [approvalFilter, setApprovalFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'DECLINED'>('ALL');
  const [declinePromptCard, setDeclinePromptCard] = useState<MemberRecord | null>(null);
  const [declineReasonInput, setDeclineReasonInput] = useState('');
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  const [agents, setAgents] = useState<AgentRecord[]>([]);
  const [agentSearch, setAgentSearch] = useState('');
  const [isAddAgentOpen, setIsAddAgentOpen] = useState(false);
  const [copiedAgentId, setCopiedAgentId] = useState<string | null>(null);
  const [newAgentForm, setNewAgentForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    upiId: '',
    city: 'Harsh Vihar, Delhi'
  });

  const [activities, setActivities] = useState<ActivityLogItem[]>([]);
  const [activityFilter, setActivityFilter] = useState<string>('ALL');

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      setAgents(getStoredAgents());
      setActivities(getStoredActivities());
    }

    const handleDataUpdate = () => {
      setAgents(getStoredAgents());
      setActivities(getStoredActivities());
    };

    window.addEventListener('globalcarelink:agent_updated', handleDataUpdate);
    window.addEventListener('globalcarelink:new_activity', handleDataUpdate);
    window.addEventListener('globalcarelink:new_submission', handleDataUpdate);

    return () => {
      window.removeEventListener('globalcarelink:agent_updated', handleDataUpdate);
      window.removeEventListener('globalcarelink:new_activity', handleDataUpdate);
      window.removeEventListener('globalcarelink:new_submission', handleDataUpdate);
    };
  }, [isOpen, isAuthenticated]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (
      loginEmail.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
      loginPassword === ADMIN_PASSWORD
    ) {
      setIsAuthenticated(true);
      sessionStorage.setItem('gcl_admin_authenticated', 'true');
      setLoginPassword('');
      setLoginError('');
      setAgents(getStoredAgents());
      setActivities(getStoredActivities());
    } else {
      setLoginError('Invalid Admin Email or Password. Access is restricted to authorized administrators only.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('gcl_admin_authenticated');
    setSelectedRecord(null);
    setActiveView('list');
    setLoginEmail('');
    setLoginPassword('');
    setLoginError('');
  };

  if (!isOpen) return null;

  const pendingCount = submissions.filter(s => (s.approvalStatus || 'PENDING') === 'PENDING').length;
  const approvedCount = submissions.filter(s => s.approvalStatus === 'APPROVED').length;
  const declinedCount = submissions.filter(s => s.approvalStatus === 'DECLINED').length;

  const filteredSubmissions = submissions.filter(s => {
    const term = searchTerm.toLowerCase();
    const survey = s.surveyData;
    const matchesSearch = (
      s.fullName.toLowerCase().includes(term) ||
      s.mobile.includes(term) ||
      s.cardNumber.toLowerCase().includes(term) ||
      (s.referredByAgentId && s.referredByAgentId.toLowerCase().includes(term)) ||
      (survey?.aadhaarNo && survey.aadhaarNo.includes(term)) ||
      (survey?.fatherOrHusbandName && survey.fatherOrHusbandName.toLowerCase().includes(term))
    );

    if (!matchesSearch) return false;
    const status = s.approvalStatus || 'PENDING';
    if (approvalFilter === 'ALL') return true;
    return status === approvalFilter;
  });

  const filteredAgents = agents.filter(a => {
    const term = agentSearch.toLowerCase();
    return (
      a.agentId.toLowerCase().includes(term) ||
      a.fullName.toLowerCase().includes(term) ||
      a.mobile.includes(term) ||
      a.upiId.toLowerCase().includes(term) ||
      a.city.toLowerCase().includes(term)
    );
  });

  const filteredActivities = activities.filter(act => {
    if (activityFilter === 'ALL') return true;
    return act.type === activityFilter;
  });

  const handleApproveSubmission = (record: MemberRecord) => {
    approveCardSubmission(record.cardNumber, 'Approved by Admin');
    onRefresh();
    setAgents(getStoredAgents());
    setActivities(getStoredActivities());
    if (selectedRecord?.cardNumber === record.cardNumber) {
      setSelectedRecord(prev => prev ? { ...prev, approvalStatus: 'APPROVED', approvedAt: new Date().toISOString() } : null);
    }
    const agentMsg = record.referredByAgentId
      ? ` and ₹200 commission has been credited to Agent ${record.referredByAgentId}.`
      : '.';
    setActionSuccessMessage(`Card ${record.cardNumber} (${record.fullName}) approved${agentMsg}`);
    setTimeout(() => setActionSuccessMessage(null), 4500);
  };

  const handleOpenDeclinePrompt = (record: MemberRecord) => {
    setDeclinePromptCard(record);
    setDeclineReasonInput('Payment verification pending or invalid details');
  };

  const handleConfirmDecline = () => {
    if (!declinePromptCard) return;
    declineCardSubmission(declinePromptCard.cardNumber, declineReasonInput || 'Declined by Admin');
    onRefresh();
    setAgents(getStoredAgents());
    setActivities(getStoredActivities());
    if (selectedRecord?.cardNumber === declinePromptCard.cardNumber) {
      setSelectedRecord(prev => prev ? { ...prev, approvalStatus: 'DECLINED', declineReason: declineReasonInput } : null);
    }
    const agentMsg = declinePromptCard.referredByAgentId
      ? ` (Agent ${declinePromptCard.referredByAgentId} commission withheld)`
      : '';
    setActionSuccessMessage(`Card ${declinePromptCard.cardNumber} declined${agentMsg}.`);
    setTimeout(() => setActionSuccessMessage(null), 4500);
    setDeclinePromptCard(null);
    setDeclineReasonInput('');
  };

  const handleDeleteSubmission = (cardNum: string) => {
    deleteSubmission(cardNum);
    onRefresh();
    if (selectedRecord?.cardNumber === cardNum) {
      setSelectedRecord(null);
      setActiveView('list');
    }
    setActionSuccessMessage(`Application ${cardNum} removed from registry.`);
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  const handleToggleAgentPayout = (agentId: string) => {
    const current = getStoredAgents();
    const target = current.find(a => a.agentId === agentId);
    if (target) {
      target.payoutStatus = target.payoutStatus === 'PAID' ? 'PENDING' : 'PAID';
      saveAgent(target);
      setAgents(getStoredAgents());
    }
  };

  const handleCreateAgentFromAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const nextId = generateNextAgentId();
    const agent: AgentRecord = {
      agentId: nextId,
      fullName: newAgentForm.fullName.trim(),
      mobile: newAgentForm.mobile.trim(),
      email: newAgentForm.email.trim() || `${nextId}@globalcarelinkservices.org`,
      upiId: newAgentForm.upiId.trim(),
      city: newAgentForm.city.trim(),
      createdAt: new Date().toISOString(),
      totalReferrals: 0,
      totalEarnings: 0,
      commissionPerCard: 200,
      status: 'ACTIVE',
      payoutStatus: 'PENDING',
      referredCards: []
    };

    saveAgent(agent);
    setAgents(getStoredAgents());
    setIsAddAgentOpen(false);
    setNewAgentForm({ fullName: '', mobile: '', email: '', upiId: '', city: 'Harsh Vihar, Delhi' });
  };

  // ================= ADMIN LOGIN GATE (NO AUTOFILL / NO QUICK FILL) =================
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        <div className="bg-[#071426] border-2 border-sky-400/50 rounded-3xl max-w-md w-full shadow-2xl relative overflow-hidden text-white">

          <div className="p-4 border-b border-sky-400/20 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
              <Lock className="w-3.5 h-3.5 text-sky-400" />
              <span>Admin Protected Area</span>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 sm:p-8 relative z-10">
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-full bg-white p-1 border-2 border-sky-400 mx-auto mb-3.5 flex items-center justify-center shadow-lg">
                <CompanyLogo className="w-full h-full" />
              </div>
              <span className="text-[11px] font-mono font-bold text-sky-400 uppercase tracking-widest block mb-1">
                GLOBAL CARE LINK SERVICES LLP
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white font-display">
                Administrator Login
              </h3>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                Authorized administrators only. Enter your credentials below to manage card approvals, agents, and website activity logs.
              </p>
            </div>

            {loginError && (
              <div className="mb-5 p-3 rounded-xl bg-rose-950 border border-rose-500 text-xs text-rose-200 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} autoComplete="off" className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-sky-200 mb-1.5">
                  Admin Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sky-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    name="admin_user_email"
                    autoComplete="off"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="Enter admin email"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#040a14] border border-sky-400/40 focus:border-sky-400 rounded-xl text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-sky-200 mb-1.5">
                  Master Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sky-400">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="admin_user_secret"
                    autoComplete="new-password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full pl-10 pr-10 py-2.5 bg-[#040a14] border border-sky-400/40 focus:border-sky-400 rounded-xl text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none transition-colors font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-sky-300 cursor-pointer"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                style={{ backgroundColor: '#38bdf8', color: '#03070e' }}
                className="w-full mt-2 py-3 bg-sky-400 hover:bg-sky-300 text-[#03070e] font-black text-xs sm:text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#03070e]" />
                <span>Login to Admin Panel</span>
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-slate-800 text-center">
              <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-sky-400" />
                <span>Restricted to Authorized Admin Only · All Actions Audited</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const totalCardsRevenue = submissions.length * 599;
  const totalCommissionsEarned = agents.reduce((acc, a) => acc + (a.totalEarnings || 0), 0);
  const totalReferralCards = submissions.filter(s => !!s.referredByAgentId).length;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#07111e] rounded-3xl max-w-6xl w-full max-h-[94vh] flex flex-col shadow-2xl relative border border-sky-400/35 text-slate-100 overflow-hidden">

        {/* Header */}
        <div className="bg-[#050d1a] text-white p-4 sm:p-5 border-b border-sky-400/30 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white border border-sky-400/60 p-0.5 flex items-center justify-center shrink-0">
              <CompanyLogo className="w-full h-full" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono font-bold text-sky-400 uppercase tracking-wider">
                  Company Admin Command Center
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {submissions.length} Total Cards
                </span>
                <span className="bg-sky-500/20 text-sky-300 border border-sky-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {agents.length} Agents
                </span>
                <span className="bg-slate-800 text-slate-200 border border-slate-700 text-[10px] font-mono px-2 py-0.5 rounded-md">
                  {ADMIN_EMAIL}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-white font-display mt-0.5">
                GLOBAL CARE LINK SERVICES LLP · Master Administration Panel
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => {
                onRefresh();
                setAgents(getStoredAgents());
                setActivities(getStoredActivities());
              }}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition-colors cursor-pointer"
              title="Refresh Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={handleLogout}
              className="px-3 py-2 bg-rose-950 hover:bg-rose-900 text-rose-300 hover:text-white text-xs font-semibold rounded-xl border border-rose-700 flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Logout from Admin Portal"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer ml-1"
              title="Close Portal"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Master Navigation Bar (4 Tabs) */}
        <div className="bg-[#0a1628] border-b border-sky-400/20 px-4 sm:px-6 flex items-center justify-between gap-2 overflow-x-auto text-xs font-bold shrink-0">
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                setAdminTab('submissions');
                setActiveView('list');
              }}
              className={`py-3 px-4 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                adminTab === 'submissions'
                  ? 'border-sky-400 text-white bg-[#0e2038] font-extrabold'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4 text-sky-400" />
              <span>1. Card Applications ({submissions.length})</span>
            </button>

            <button
              onClick={() => setAdminTab('agents')}
              className={`py-3 px-4 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                adminTab === 'agents'
                  ? 'border-sky-400 text-white bg-[#0e2038] font-extrabold'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4 text-sky-400" />
              <span>2. Agents &amp; Referrals ({agents.length})</span>
            </button>

            <button
              onClick={() => setAdminTab('activities')}
              className={`py-3 px-4 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                adminTab === 'activities'
                  ? 'border-sky-400 text-white bg-[#0e2038] font-extrabold'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>3. Live Activity Log ({activities.length})</span>
            </button>

            <button
              onClick={() => setAdminTab('analytics')}
              className={`py-3 px-4 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                adminTab === 'analytics'
                  ? 'border-sky-400 text-white bg-[#0e2038] font-extrabold'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <TrendingUp className="w-4 h-4 text-sky-400" />
              <span>4. Referral Summary &amp; Analytics</span>
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-2">
            {adminTab === 'submissions' && (
              <button
                onClick={() => exportSubmissionsToCSV(submissions)}
                className="px-3 py-1.5 bg-sky-400 hover:bg-sky-300 text-[#03070e] text-xs font-black rounded-lg flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Submissions CSV</span>
              </button>
            )}
            {adminTab === 'agents' && (
              <button
                onClick={() => exportAgentsToCSV(agents)}
                className="px-3 py-1.5 bg-sky-400 hover:bg-sky-300 text-[#03070e] text-xs font-black rounded-lg flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Agents CSV</span>
              </button>
            )}
            {adminTab === 'activities' && (
              <button
                onClick={() => exportActivitiesToCSV(activities)}
                className="px-3 py-1.5 bg-sky-400 hover:bg-sky-300 text-[#03070e] text-xs font-black rounded-lg flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Activities CSV</span>
              </button>
            )}
          </div>
        </div>

        {/* View Switcher if a record is selected */}
        {adminTab === 'submissions' && selectedRecord && (
          <div className="bg-[#091526] px-4 sm:px-6 py-2.5 border-b border-sky-400/20 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-slate-400">Selected Customer:</span>
              <strong className="text-white">{selectedRecord.fullName}</strong>
              <span className="font-mono text-sky-300 bg-sky-500/15 border border-sky-400/30 px-2 py-0.5 rounded">
                {selectedRecord.cardNumber}
              </span>
              {selectedRecord.referredByAgentId && (
                <span className="bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded text-[10px] font-mono">
                  Referred by: {selectedRecord.referredByAgentId}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveView('list')}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  activeView === 'list' ? 'bg-sky-400 text-[#03070e]' : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                List View
              </button>
              <button
                onClick={() => setActiveView('surveyDoc')}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  activeView === 'surveyDoc' ? 'bg-sky-400 text-[#03070e]' : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                View 2-Page Survey Form
              </button>
              <button
                onClick={() => setActiveView('cardView')}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  activeView === 'cardView' ? 'bg-sky-400 text-[#03070e]' : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                View Official Card
              </button>
            </div>
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#050b14]">

          {/* ================= TAB 1: CUSTOMER SUBMISSIONS ================= */}
          {adminTab === 'submissions' && (
            <>
              {activeView === 'list' && (
                <div className="space-y-4">

                  {actionSuccessMessage && (
                    <div className="p-3.5 bg-emerald-950 border border-emerald-500 rounded-2xl text-xs font-bold text-emerald-200 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{actionSuccessMessage}</span>
                    </div>
                  )}

                  {pendingCount > 0 && (
                    <div className="p-4 bg-[#0c1d36] border border-amber-400/50 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#03070e] flex items-center justify-center shrink-0">
                          <Clock className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-2 flex-wrap">
                            <span>{pendingCount} New Cards Pending Admin Approval</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-[#03070e]">Action Needed</span>
                          </h4>
                          <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                            Agent commission (Upto ₹200) is credited only after you click <strong>Approve</strong> on the card application.
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setApprovalFilter('PENDING')}
                        className="px-3.5 py-2 rounded-xl text-xs font-black bg-amber-400 hover:bg-amber-300 text-[#03070e] cursor-pointer shrink-0"
                      >
                        View Pending Only ({pendingCount})
                      </button>
                    </div>
                  )}

                  {/* Search & Filter */}
                  <div className="flex flex-col gap-3 bg-[#091526] p-3.5 rounded-2xl border border-sky-400/25">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div className="relative w-full sm:w-96">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Search by Name, Phone, Aadhaar, Card No, Agent ID..."
                          className="w-full pl-9 pr-4 py-2 bg-[#040a14] border border-sky-400/30 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                        />
                      </div>

                      <div className="text-xs text-slate-400 font-medium">
                        Showing {filteredSubmissions.length} of {submissions.length} Applications
                      </div>
                    </div>

                    <div className="pt-2 border-t border-sky-400/15 flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold text-slate-400">Filter by Status:</span>

                      <button
                        onClick={() => setApprovalFilter('ALL')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          approvalFilter === 'ALL'
                            ? 'bg-sky-400 text-[#03070e]'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        All Applications ({submissions.length})
                      </button>

                      <button
                        onClick={() => setApprovalFilter('PENDING')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                          approvalFilter === 'PENDING'
                            ? 'bg-amber-400 text-[#03070e]'
                            : 'bg-amber-950/60 text-amber-300 border border-amber-500/40 hover:bg-amber-900/60'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Pending ({pendingCount})</span>
                      </button>

                      <button
                        onClick={() => setApprovalFilter('APPROVED')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                          approvalFilter === 'APPROVED'
                            ? 'bg-emerald-500 text-white'
                            : 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-900/60'
                        }`}
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Approved ({approvedCount})</span>
                      </button>

                      <button
                        onClick={() => setApprovalFilter('DECLINED')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                          approvalFilter === 'DECLINED'
                            ? 'bg-rose-600 text-white'
                            : 'bg-rose-950/60 text-rose-300 border border-rose-500/40 hover:bg-rose-900/60'
                        }`}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Declined ({declinedCount})</span>
                      </button>
                    </div>
                  </div>

                  {/* Submissions Table */}
                  <div className="bg-[#091526] rounded-2xl border border-sky-400/25 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#0c1d36] text-sky-300 uppercase text-[10px] tracking-wider font-extrabold border-b border-sky-400/20">
                            <th className="py-3 px-4">Card No</th>
                            <th className="py-3 px-4">Customer Name</th>
                            <th className="py-3 px-4">Mobile</th>
                            <th className="py-3 px-4">Aadhaar / DOB</th>
                            <th className="py-3 px-4">Referred By</th>
                            <th className="py-3 px-4">Fee</th>
                            <th className="py-3 px-4">Approval &amp; Commission</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-sky-400/15">
                          {filteredSubmissions.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="py-8 text-center text-slate-400">
                                No applications match the selected filter.
                              </td>
                            </tr>
                          ) : (
                            filteredSubmissions.map((record) => {
                              const s = record.surveyData;
                              const status = record.approvalStatus || 'PENDING';

                              return (
                                <tr key={record.cardNumber} className="hover:bg-sky-950/40 transition-colors">
                                  <td className="py-3 px-4 font-mono font-bold text-sky-300">
                                    {record.cardNumber}
                                  </td>
                                  <td className="py-3 px-4">
                                    <div className="font-bold text-white">{record.fullName}</div>
                                    <div className="text-[10px] text-slate-400">{record.preferredLocation}</div>
                                  </td>
                                  <td className="py-3 px-4 font-mono text-slate-200">
                                    {record.mobile}
                                  </td>
                                  <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                                    <div>{s?.aadhaarNo || '—'}</div>
                                    <div className="text-[10px] text-slate-400">{record.dob} ({record.gender})</div>
                                  </td>
                                  <td className="py-3 px-4">
                                    {record.referredByAgentId ? (
                                      <span className="font-mono text-xs font-bold text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded border border-amber-400/35">
                                        {record.referredByAgentId}
                                      </span>
                                    ) : (
                                      <span className="text-[11px] text-slate-400">Direct</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-4">
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 font-mono">
                                      ₹599
                                    </span>
                                  </td>

                                  <td className="py-3 px-4">
                                    {status === 'PENDING' && (
                                      <div className="space-y-1.5">
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40">
                                          <Clock className="w-3 h-3 text-amber-400" />
                                          <span>Pending Review</span>
                                        </span>
                                        {record.referredByAgentId && (
                                          <div className="text-[10px] text-amber-300 font-semibold">
                                            Commission: On Hold
                                          </div>
                                        )}
                                        <div className="flex items-center gap-1.5 pt-0.5">
                                          <button
                                            onClick={() => handleApproveSubmission(record)}
                                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                                          >
                                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                                            <span>Approve</span>
                                          </button>
                                          <button
                                            onClick={() => handleOpenDeclinePrompt(record)}
                                            className="px-2 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 font-semibold text-[11px] rounded-lg border border-rose-500/50 flex items-center gap-1 cursor-pointer transition-colors"
                                          >
                                            <X className="w-3.5 h-3.5" />
                                            <span>Decline</span>
                                          </button>
                                        </div>
                                      </div>
                                    )}

                                    {status === 'APPROVED' && (
                                      <div className="space-y-1">
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                                          <CheckCircle className="w-3 h-3 text-emerald-400" />
                                          <span>Approved &amp; Active</span>
                                        </span>
                                        {record.referredByAgentId ? (
                                          <div className="text-[10px] text-emerald-400 font-bold">
                                            ₹200 Released to {record.referredByAgentId}
                                          </div>
                                        ) : (
                                          <div className="text-[10px] text-slate-400">Direct User</div>
                                        )}
                                        <button
                                          onClick={() => handleOpenDeclinePrompt(record)}
                                          className="text-[10px] text-slate-400 hover:text-rose-400 underline block cursor-pointer"
                                        >
                                          Revoke / Decline
                                        </button>
                                      </div>
                                    )}

                                    {status === 'DECLINED' && (
                                      <div className="space-y-1">
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-400/40">
                                          <XCircle className="w-3 h-3 text-rose-400" />
                                          <span>Declined</span>
                                        </span>
                                        {record.declineReason && (
                                          <div className="text-[10px] text-rose-300 font-medium truncate max-w-[140px]" title={record.declineReason}>
                                            {record.declineReason}
                                          </div>
                                        )}
                                        <button
                                          onClick={() => handleApproveSubmission(record)}
                                          className="text-[10px] text-emerald-400 hover:underline font-bold block cursor-pointer"
                                        >
                                          Approve Now
                                        </button>
                                      </div>
                                    )}
                                  </td>

                                  <td className="py-3 px-4 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button
                                        onClick={() => {
                                          setSelectedRecord(record);
                                          setActiveView('surveyDoc');
                                        }}
                                        className="p-1.5 bg-slate-800 hover:bg-sky-500/20 text-slate-300 hover:text-sky-300 rounded-lg transition-colors cursor-pointer"
                                        title="View 2-Page Survey Form"
                                      >
                                        <Eye className="w-4 h-4" />
                                      </button>
                                      <button
                                        onClick={() => {
                                          setSelectedRecord(record);
                                          setActiveView('cardView');
                                        }}
                                        className="p-1.5 bg-slate-800 hover:bg-sky-500/20 text-slate-300 hover:text-sky-300 rounded-lg transition-colors cursor-pointer"
                                        title="View & Print Healthcare Card"
                                      >
                                        <IdCard className="w-4 h-4" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteSubmission(record.cardNumber)}
                                        className="p-1.5 bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                                        title="Delete Application"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              )}

              {/* View 2-Page Survey Form */}
              {activeView === 'surveyDoc' && selectedRecord && (
                <div className="space-y-4 max-w-4xl mx-auto">
                  <div className="flex items-center justify-between pb-3 border-b border-sky-400/20">
                    <div>
                      <h3 className="text-base font-extrabold text-white">
                        Official Patient Assistance &amp; Health Survey Form Document
                      </h3>
                      <p className="text-xs text-slate-400">
                        Member ID: {selectedRecord.cardNumber} · Applicant: {selectedRecord.fullName}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => printDocumentById('admin-survey-document')}
                        className="px-4 py-2 bg-sky-400 hover:bg-sky-300 text-[#03070e] text-xs font-black rounded-xl flex items-center gap-1.5 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Document</span>
                      </button>
                      <button
                        onClick={() => setActiveView('list')}
                        className="px-3 py-2 bg-slate-800 text-slate-200 text-xs font-semibold rounded-xl hover:bg-slate-700 cursor-pointer"
                      >
                        Back to List
                      </button>
                    </div>
                  </div>

                  {/* Admin Approval Decision Bar */}
                  <div className="bg-[#091526] p-4 rounded-2xl border border-sky-400/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                        (selectedRecord.approvalStatus || 'PENDING') === 'APPROVED'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                          : selectedRecord.approvalStatus === 'DECLINED'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                      }`}>
                        {(selectedRecord.approvalStatus || 'PENDING') === 'APPROVED' ? <Check className="w-5 h-5 stroke-[3]" /> : selectedRecord.approvalStatus === 'DECLINED' ? <X className="w-5 h-5 stroke-[3]" /> : <Clock className="w-5 h-5" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-300">Approval Status:</span>
                          <span className="px-2 py-0.5 rounded text-[11px] font-black uppercase bg-slate-800 text-sky-300 border border-sky-400/30">
                            {selectedRecord.approvalStatus || 'PENDING'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {selectedRecord.referredByAgentId
                            ? `Referred by: ${selectedRecord.referredByAgentId} · Agent Commission: ₹200 ${selectedRecord.approvalStatus === 'APPROVED' ? '(Credited)' : '(On Hold)'}`
                            : 'Direct enrollment (No Agent Commission)'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleApproveSubmission(selectedRecord)}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>Approve Application</span>
                      </button>
                      <button
                        onClick={() => handleOpenDeclinePrompt(selectedRecord)}
                        className="px-3.5 py-2 bg-rose-950 hover:bg-rose-900 text-rose-200 font-bold text-xs rounded-xl border border-rose-500/50 flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Decline</span>
                      </button>
                    </div>
                  </div>

                  {/* Official 2-Page Paper Document Replica (Clean Printable White Sheet) */}
                  <div id="admin-survey-document" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-300 shadow-md space-y-6 text-xs text-slate-800">
                    <div className="border-b-2 border-slate-900 pb-4 text-center">
                      <div className="flex items-center justify-center gap-3 mb-1">
                        <CompanyLogo className="w-10 h-10" />
                        <h2 className="text-xl font-black tracking-wider uppercase text-slate-950 font-display">
                          GLOBAL CARE LINK SERVICES LLP
                        </h2>
                      </div>
                      <p className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                        PATIENT ASSISTANCE &amp; HEALTH SURVEY FORM
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                        LLPIN: ADC-8783 | PAN: ABFFG3534R | TAN: DELG35173F | Harsh Vihar, North East Delhi - 110093
                      </p>
                    </div>

                    {/* Section 1 */}
                    <div className="space-y-2">
                      <div className="bg-[#071933] text-white px-3 py-1 font-bold text-xs uppercase tracking-wider rounded">
                        1. PATIENT PROFILE
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <div>
                          <span className="text-slate-500 block text-[10px]">Full Name:</span>
                          <strong>{selectedRecord.fullName}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Contact No:</span>
                          <strong>{selectedRecord.mobile}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Gender / DOB:</span>
                          <strong>{selectedRecord.gender} · {selectedRecord.dob}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Blood Group:</span>
                          <strong className="text-rose-700">{selectedRecord.surveyData?.bloodGroup || 'B+'}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Father / Husband:</span>
                          <span>{selectedRecord.surveyData?.fatherOrHusbandName || '—'}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Aadhaar No:</span>
                          <span className="font-mono">{selectedRecord.surveyData?.aadhaarNo || '—'}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Height / Weight:</span>
                          <span>{selectedRecord.surveyData?.height || '—'} · {selectedRecord.surveyData?.weight || '—'}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Occupation:</span>
                          <span>{selectedRecord.surveyData?.occupation || '—'}</span>
                        </div>
                        <div className="col-span-2 sm:col-span-3">
                          <span className="text-slate-500 block text-[10px]">Address:</span>
                          <span>{selectedRecord.surveyData?.currentAddress || selectedRecord.preferredLocation}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Referred By Agent:</span>
                          <strong className="text-amber-700 font-mono">{selectedRecord.referredByAgentId || 'Direct'}</strong>
                        </div>
                      </div>
                    </div>

                    {/* Section 2 */}
                    <div className="space-y-2">
                      <div className="bg-[#071933] text-white px-3 py-1 font-bold text-xs uppercase tracking-wider rounded">
                        2. MEDICAL &amp; HOSPITALIZATION SURVEY
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <div className="flex items-center gap-2">
                          <span className={`w-3.5 h-3.5 rounded border ${selectedRecord.surveyData?.gallbladderStones ? 'bg-amber-500 border-amber-600' : 'bg-white border-slate-300'}`} />
                          <span>Gallbladder Stones</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`w-3.5 h-3.5 rounded border ${selectedRecord.surveyData?.kidneyStones ? 'bg-amber-500 border-amber-600' : 'bg-white border-slate-300'}`} />
                          <span>Kidney Stones</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`w-3.5 h-3.5 rounded border ${selectedRecord.surveyData?.hernia ? 'bg-amber-500 border-amber-600' : 'bg-white border-slate-300'}`} />
                          <span>Hernia</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`w-3.5 h-3.5 rounded border ${selectedRecord.surveyData?.pilesFistula ? 'bg-amber-500 border-amber-600' : 'bg-white border-slate-300'}`} />
                          <span>Piles / Fistula</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`w-3.5 h-3.5 rounded border ${selectedRecord.surveyData?.rasoliFibroid ? 'bg-amber-500 border-amber-600' : 'bg-white border-slate-300'}`} />
                          <span>Fibroid / Tumor</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`w-3.5 h-3.5 rounded border ${selectedRecord.surveyData?.otherCriticalIllness ? 'bg-amber-500 border-amber-600' : 'bg-white border-slate-300'}`} />
                          <span>Other Critical Illness</span>
                        </div>
                      </div>
                    </div>

                    {/* Section 3 & 4 */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="bg-[#071933] text-white px-3 py-1 font-bold text-xs uppercase tracking-wider rounded">
                          3. PREFERRED HOSPITALS
                        </div>
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                          {selectedRecord.surveyData?.preferredHospitals?.map((h, i) => (
                            <div key={h.id || i} className="text-[11px]">
                              {i + 1}. <strong>{h.hospitalName || '—'}</strong> ({h.location || 'Delhi'})
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="bg-[#071933] text-white px-3 py-1 font-bold text-xs uppercase tracking-wider rounded">
                          4. INSURANCE STATUS
                        </div>
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-[11px] space-y-1">
                          <div>Type: <strong className="uppercase">{selectedRecord.surveyData?.insuranceType || 'Cash'}</strong></div>
                          {selectedRecord.surveyData?.insuranceType === 'ayushman' && (
                            <div>Card No: <span className="font-mono">{selectedRecord.surveyData?.ayushmanCardNo}</span></div>
                          )}
                          {selectedRecord.surveyData?.insuranceType === 'private' && (
                            <div>TPA/Company: <span>{selectedRecord.surveyData?.companyTpa}</span></div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Section 5 */}
                    <div className="space-y-2">
                      <div className="bg-[#071933] text-white px-3 py-1 font-bold text-xs uppercase tracking-wider rounded">
                        5. EMERGENCY CONTACTS
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                        {selectedRecord.surveyData?.emergencyContacts?.map((c, i) => (
                          <div key={c.sNo || i} className="py-1 flex items-center justify-between text-[11px] border-b border-slate-100 last:border-b-0">
                            <div><strong>{c.name || '—'}</strong> ({c.relationship || 'Relative'})</div>
                            <div className="font-mono">{c.contactNo || '—'} · {c.remarksVehicle || 'Vehicle Available'}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
                      <span>Declaration Date: {selectedRecord.surveyData?.declarationDate || selectedRecord.issueDate}</span>
                      <span>Place: {selectedRecord.surveyData?.declarationPlace || 'Delhi'}</span>
                      <span>Applicant Signature: <strong className="text-slate-900 underline">{selectedRecord.surveyData?.signatureName || selectedRecord.fullName}</strong></span>
                    </div>
                  </div>
                </div>
              )}

              {/* View Official Card */}
              {activeView === 'cardView' && selectedRecord && (
                <div className="space-y-4 max-w-4xl mx-auto">
                  <div className="flex items-center justify-between pb-3 border-b border-sky-400/20">
                    <div>
                      <h3 className="text-base font-extrabold text-white">Customer Healthcare Card Preview</h3>
                      <p className="text-xs text-slate-400">Member ID: {selectedRecord.cardNumber}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => printOfficialCard('admin-preview-card')}
                        className="px-4 py-2 bg-sky-400 hover:bg-sky-300 text-[#03070e] text-xs font-black rounded-xl flex items-center gap-1.5 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Blue Card</span>
                      </button>
                      <button
                        onClick={() => setActiveView('list')}
                        className="px-3 py-2 bg-slate-800 text-slate-200 text-xs font-semibold rounded-xl hover:bg-slate-700 cursor-pointer"
                      >
                        Back to List
                      </button>
                    </div>
                  </div>

                  {/* Decision Bar in Card View */}
                  <div className="bg-[#091526] p-4 rounded-2xl border border-sky-400/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                        (selectedRecord.approvalStatus || 'PENDING') === 'APPROVED'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : selectedRecord.approvalStatus === 'DECLINED'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {(selectedRecord.approvalStatus || 'PENDING') === 'APPROVED' ? '✓' : selectedRecord.approvalStatus === 'DECLINED' ? '✕' : '•'}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white block">
                          Status: {selectedRecord.approvalStatus || 'PENDING'}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {selectedRecord.referredByAgentId ? `Referred by: ${selectedRecord.referredByAgentId} · Commission: ₹200` : 'Direct customer'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleApproveSubmission(selectedRecord)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => handleOpenDeclinePrompt(selectedRecord)}
                        className="px-3 py-1.5 bg-rose-950 hover:bg-rose-900 text-rose-200 font-bold text-xs rounded-xl border border-rose-500/50 flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Decline</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-center my-4">
                    <OfficialCompanyCard
                      id="admin-preview-card"
                      data={{
                        cardNumber: selectedRecord.cardNumber,
                        customerName: selectedRecord.fullName,
                        customerMobile: selectedRecord.mobile,
                        dateOfIssue: selectedRecord.issueDate,
                        validity: selectedRecord.validTill,
                        photoUrl: selectedRecord.photoUrl,
                        agentId: selectedRecord.referredByAgentId || selectedRecord.surveyData?.referredByAgentId || 'gcl001',
                        approvalStatus: selectedRecord.approvalStatus || 'PENDING'
                      }}
                    />
                  </div>
                </div>
              )}
            </>
          )}

          {/* ================= TAB 2: AGENTS & REFERRAL PARTNERS ================= */}
          {adminTab === 'agents' && (
            <div className="space-y-4">

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#091526] p-4 rounded-2xl border border-sky-400/25">
                <div className="relative w-full sm:w-96">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={agentSearch}
                    onChange={(e) => setAgentSearch(e.target.value)}
                    placeholder="Search by Agent ID, Name, Phone, UPI..."
                    className="w-full pl-9 pr-4 py-2 bg-[#040a14] border border-sky-400/30 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 font-mono"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsAddAgentOpen(true)}
                    className="px-4 py-2 bg-sky-400 hover:bg-sky-300 text-[#03070e] text-xs font-black rounded-xl flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Agent (Next: {generateNextAgentId()})</span>
                  </button>

                  <button
                    onClick={() => exportAgentsToCSV(agents)}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              {isAddAgentOpen && (
                <div className="bg-[#0c1d36] border border-sky-400/40 p-5 rounded-2xl">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <Users className="w-4 h-4 text-sky-400" />
                      <span>Create New Agent Partner (Allocated Agent ID: {generateNextAgentId()})</span>
                    </h4>
                    <button
                      onClick={() => setIsAddAgentOpen(false)}
                      className="text-slate-400 hover:text-white p-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleCreateAgentFromAdmin} className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <label className="block text-sky-200 font-bold mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={newAgentForm.fullName}
                        onChange={(e) => setNewAgentForm({ ...newAgentForm, fullName: e.target.value })}
                        placeholder="e.g. Ramesh Kumar"
                        className="w-full px-3 py-2 bg-[#040a14] border border-sky-400/30 rounded-xl text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sky-200 font-bold mb-1">Mobile Number *</label>
                      <input
                        type="tel"
                        required
                        value={newAgentForm.mobile}
                        onChange={(e) => setNewAgentForm({ ...newAgentForm, mobile: e.target.value })}
                        placeholder="+91 98111 XXXXX"
                        className="w-full px-3 py-2 bg-[#040a14] border border-sky-400/30 rounded-xl text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-sky-200 font-bold mb-1">UPI ID (For Payout) *</label>
                      <input
                        type="text"
                        required
                        value={newAgentForm.upiId}
                        onChange={(e) => setNewAgentForm({ ...newAgentForm, upiId: e.target.value })}
                        placeholder="e.g. 98111XXXXX@paytm"
                        className="w-full px-3 py-2 bg-[#040a14] border border-sky-400/30 rounded-xl text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-sky-200 font-bold mb-1">City / Area *</label>
                      <input
                        type="text"
                        required
                        value={newAgentForm.city}
                        onChange={(e) => setNewAgentForm({ ...newAgentForm, city: e.target.value })}
                        placeholder="Harsh Vihar, Delhi"
                        className="w-full px-3 py-2 bg-[#040a14] border border-sky-400/30 rounded-xl text-white"
                      />
                    </div>

                    <div className="sm:col-span-4 flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setIsAddAgentOpen(false)}
                        className="px-4 py-2 bg-slate-800 text-slate-200 font-semibold rounded-xl cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2 bg-sky-400 hover:bg-sky-300 text-[#03070e] font-black rounded-xl cursor-pointer"
                      >
                        Save &amp; Issue Agent ID
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Agents Table */}
              <div className="bg-[#091526] rounded-2xl border border-sky-400/25 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#0c1d36] text-sky-300 uppercase text-[10px] tracking-wider font-extrabold border-b border-sky-400/20">
                        <th className="py-3 px-4">Agent ID</th>
                        <th className="py-3 px-4">Agent Name</th>
                        <th className="py-3 px-4">Contact &amp; Location</th>
                        <th className="py-3 px-4">UPI for Payout</th>
                        <th className="py-3 px-4 text-center">Referrals (Approved / Pending)</th>
                        <th className="py-3 px-4 text-center">Confirmed Commission</th>
                        <th className="py-3 px-4 text-center">On Hold</th>
                        <th className="py-3 px-4 text-center">Payout Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-400/15">
                      {filteredAgents.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="py-8 text-center text-slate-400">
                            No agents found matching your query.
                          </td>
                        </tr>
                      ) : (
                        filteredAgents.map((agent) => (
                          <tr key={agent.agentId} className="hover:bg-sky-950/40 transition-colors">
                            <td className="py-3 px-4">
                              <span className="font-mono text-xs font-black text-sky-300 bg-sky-500/15 px-2.5 py-1 rounded-md border border-sky-400/35">
                                {agent.agentId}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-bold text-white">{agent.fullName}</div>
                              <div className="text-[10px] text-slate-400">{agent.email}</div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-mono text-slate-200">{agent.mobile}</div>
                              <div className="text-[10px] text-slate-400">{agent.city}</div>
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                              {agent.upiId}
                            </td>
                            <td className="py-3 px-4 text-center">
                              <div className="flex flex-col items-center">
                                <span className="font-extrabold text-emerald-400 text-xs">
                                  {agent.approvedReferrals || 0} Approved
                                </span>
                                {(agent.pendingReferrals || 0) > 0 && (
                                  <span className="text-[10px] text-amber-300 font-bold bg-amber-500/15 px-1.5 py-0.5 rounded border border-amber-400/35 mt-0.5">
                                    {agent.pendingReferrals} Pending
                                  </span>
                                )}
                                <span className="text-[10px] text-slate-400 mt-0.5">
                                  Total: {agent.totalReferrals || 0}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <span className="font-black text-emerald-400 text-sm font-mono">
                                ₹{agent.totalEarnings || 0}
                              </span>
                              <span className="text-[10px] text-slate-400 block">Released</span>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <span className={`font-bold text-xs font-mono ${
                                (agent.pendingCommission || 0) > 0 ? 'text-amber-400' : 'text-slate-500'
                              }`}>
                                ₹{agent.pendingCommission || 0}
                              </span>
                              <span className="text-[10px] text-slate-400 block">Awaiting Approval</span>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <button
                                onClick={() => handleToggleAgentPayout(agent.agentId)}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-black cursor-pointer transition-colors ${
                                  agent.payoutStatus === 'PAID'
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                                    : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                                }`}
                              >
                                {agent.payoutStatus === 'PAID' ? 'PAID' : 'PENDING'}
                              </button>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => {
                                  const url = `${window.location.origin}/?ref=${agent.agentId}`;
                                  navigator.clipboard.writeText(url);
                                  setCopiedAgentId(agent.agentId);
                                  setTimeout(() => setCopiedAgentId(null), 2000);
                                }}
                                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-semibold rounded-lg cursor-pointer"
                              >
                                {copiedAgentId === agent.agentId ? 'Copied ✓' : 'Copy Link'}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* ================= TAB 3: WEBSITE ACTIVITY LOG ================= */}
          {adminTab === 'activities' && (
            <div className="space-y-4">

              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#091526] p-4 rounded-2xl border border-sky-400/25">
                <div className="flex items-center gap-1.5 flex-wrap text-xs">
                  <span className="text-slate-400 font-bold mr-1">Filter Events:</span>
                  {[
                    { label: 'All Activities', value: 'ALL' },
                    { label: 'Cards Issued', value: 'CARD_ISSUED' },
                    { label: 'Agents Enrolled', value: 'AGENT_REGISTERED' },
                    { label: 'Commissions Credited', value: 'REFERRAL_CREDITED' }
                  ].map((f) => (
                    <button
                      key={f.value}
                      onClick={() => setActivityFilter(f.value)}
                      className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-colors ${
                        activityFilter === f.value
                          ? 'bg-sky-400 text-[#03070e]'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => exportActivitiesToCSV(activities)}
                  className="px-3 py-1.5 bg-sky-400 hover:bg-sky-300 text-[#03070e] text-xs font-black rounded-lg flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Activity Log CSV</span>
                </button>
              </div>

              <div className="bg-[#091526] rounded-2xl border border-sky-400/25 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-sky-400/20 pb-3">
                  <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <span>Live Real-Time Website Activity Stream</span>
                  </h4>
                  <span className="text-xs text-slate-400">Total {filteredActivities.length} Events Logged</span>
                </div>

                <div className="space-y-3">
                  {filteredActivities.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 text-xs">
                      No activities match the selected filter.
                    </div>
                  ) : (
                    filteredActivities.map((act) => (
                      <div
                        key={act.id}
                        className="p-3.5 rounded-xl border border-sky-400/20 bg-[#050d1a] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-start gap-3">
                          <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
                            act.type === 'CARD_ISSUED' || act.type === 'CARD_APPROVED'
                              ? 'bg-emerald-600 text-white'
                              : act.type === 'AGENT_REGISTERED'
                              ? 'bg-sky-400 text-[#03070e]'
                              : act.type === 'REFERRAL_CREDITED'
                              ? 'bg-amber-400 text-[#03070e]'
                              : 'bg-slate-700 text-white'
                          }`}>
                            {act.type === 'CARD_ISSUED' || act.type === 'CARD_APPROVED' ? 'ID' : act.type === 'AGENT_REGISTERED' ? 'AG' : act.type === 'REFERRAL_CREDITED' ? '₹' : 'EV'}
                          </span>

                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <strong className="text-white text-sm font-bold">{act.title}</strong>
                              <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                                {act.type}
                              </span>
                              {act.agentId && (
                                <span className="text-[10px] font-mono font-bold text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded border border-amber-400/35">
                                  Agent: {act.agentId}
                                </span>
                              )}
                              {act.cardNumber && (
                                <span className="text-[10px] font-mono font-bold text-sky-300 bg-sky-500/15 px-2 py-0.5 rounded border border-sky-400/35">
                                  Card: {act.cardNumber}
                                </span>
                              )}
                            </div>
                            <p className="text-slate-300 mt-0.5 leading-relaxed">
                              {act.details}
                            </p>
                          </div>
                        </div>

                        <div className="text-right sm:shrink-0 text-slate-400 font-mono text-[11px]">
                          <div>{act.formattedTime}</div>
                          {act.amount && (
                            <span className="text-emerald-400 font-bold text-xs block">
                              ₹{act.amount}
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          )}

          {/* ================= TAB 4: REFERRAL & REVENUE ANALYTICS ================= */}
          {adminTab === 'analytics' && (
            <div className="space-y-6">

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-[#091526] p-5 rounded-2xl border border-sky-400/25">
                  <span className="text-xs text-slate-400 font-bold block mb-1">Total Issued Cards</span>
                  <div className="text-2xl font-black text-white font-mono">{submissions.length}</div>
                  <span className="text-[11px] text-slate-400 mt-1 block">Annual Healthcare Cards</span>
                </div>

                <div className="bg-[#091526] p-5 rounded-2xl border border-sky-400/25">
                  <span className="text-xs text-slate-400 font-bold block mb-1">Total Card Revenue</span>
                  <div className="text-2xl font-black text-emerald-400 font-mono">₹{totalCardsRevenue}</div>
                  <span className="text-[11px] text-slate-400 mt-1 block">@ ₹599 / Card</span>
                </div>

                <div className="bg-[#091526] p-5 rounded-2xl border border-sky-400/25">
                  <span className="text-xs text-slate-400 font-bold block mb-1">Referred Cards</span>
                  <div className="text-2xl font-black text-amber-400 font-mono">{totalReferralCards}</div>
                  <span className="text-[11px] text-slate-400 mt-1 block">Via Agent Partner Network</span>
                </div>

                <div className="bg-[#091526] p-5 rounded-2xl border border-sky-400/25">
                  <span className="text-xs text-slate-400 font-bold block mb-1">Total Approved Commission</span>
                  <div className="text-2xl font-black text-sky-400 font-mono">₹{totalCommissionsEarned}</div>
                  <span className="text-[11px] text-slate-400 mt-1 block">@ Upto ₹200 / Approved Card</span>
                </div>
              </div>

              <div className="bg-[#091526] p-6 rounded-2xl border border-sky-400/25">
                <h4 className="text-sm font-extrabold text-white mb-4 flex items-center justify-between">
                  <span>Top Performing Agents Leaderboard</span>
                  <span className="text-xs text-slate-400 font-normal">Sorted by Total Referred Cards</span>
                </h4>

                <div className="divide-y divide-sky-400/15 text-xs">
                  {[...agents].sort((a, b) => (b.totalReferrals || 0) - (a.totalReferrals || 0)).map((agent, idx) => (
                    <div key={agent.agentId} className="py-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-full font-black flex items-center justify-center text-xs ${
                          idx === 0
                            ? 'bg-sky-400 text-[#03070e]'
                            : idx === 1
                            ? 'bg-slate-400 text-[#03070e]'
                            : 'bg-sky-900 text-sky-200'
                        }`}>
                          {idx + 1}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <strong className="text-white text-sm">{agent.fullName}</strong>
                            <span className="font-mono text-[11px] font-bold text-sky-300 bg-sky-500/15 px-2 py-0.5 rounded border border-sky-400/35">
                              {agent.agentId}
                            </span>
                          </div>
                          <span className="text-slate-400 text-[11px]">{agent.city} · UPI: {agent.upiId}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-base font-black text-white font-mono">{agent.totalReferrals || 0} Cards</span>
                        <span className="text-xs text-emerald-400 font-bold block font-mono">₹{agent.totalEarnings || 0} Earned</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Decline Application Reason Modal Popup */}
        {declinePromptCard && (
          <div className="fixed inset-0 z-60 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-[#091526] rounded-3xl max-w-md w-full p-6 border-2 border-rose-500/70 shadow-2xl space-y-4 text-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                  <X className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-white">
                    Decline Card Application
                  </h4>
                  <p className="text-xs text-slate-400">
                    Card No: <span className="font-mono font-bold text-sky-300">{declinePromptCard.cardNumber}</span> · {declinePromptCard.fullName}
                  </p>
                </div>
              </div>

              <div className="p-3 bg-rose-950/60 border border-rose-500/40 rounded-xl text-xs text-rose-200 leading-relaxed">
                <strong>Note:</strong> Declining this card will withhold or cancel the ₹200 agent commission for{' '}
                <strong>{declinePromptCard.referredByAgentId || 'N/A'}</strong>.
              </div>

              <div>
                <label className="block text-xs font-bold text-sky-200 mb-1">
                  Reason for Decline *
                </label>
                <textarea
                  rows={3}
                  value={declineReasonInput}
                  onChange={(e) => setDeclineReasonInput(e.target.value)}
                  placeholder="e.g. Payment not verified / Incorrect Aadhaar details / Duplicate card request..."
                  className="w-full p-3 bg-[#040a14] border border-sky-400/30 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setDeclinePromptCard(null);
                    setDeclineReasonInput('');
                  }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDecline}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl cursor-pointer flex items-center gap-1.5"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Confirm Decline</span>
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

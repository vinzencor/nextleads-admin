import { useState, useEffect } from 'react';
import { supabase, Company, User, Lead, CallLog, PerformanceMetric } from '../lib/supabase';
import {
  ArrowLeft,
  Building2,
  Users,
  Phone,
  TrendingUp,
  DollarSign,
  Edit,
  Download,
  Activity,
} from 'lucide-react';
import { UpgradePlanModal } from '../components/UpgradePlanModal';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { format, subDays, startOfDay } from 'date-fns';

interface CompanyDashboardProps {
  companyId: string;
  onBack: () => void;
}

export const CompanyDashboard = ({ companyId, onBack }: CompanyDashboardProps) => {
  const [company, setCompany] = useState<Company | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [callLogs, setCallLogs] = useState<CallLog[]>([]);
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [reportPeriod, setReportPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('weekly');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);

  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    plan_type: 'starter' as Company['plan_type'],
    max_staff: 15,
    voxbay_enabled: false,
    voxbay_access_token: '',
  });

  // Plan details mapping
  const planDetails = {
    starter: {
      name: 'Starter',
      price: '₹1,499/month',
      yearlyPrice: '₹15,290/year',
      staffLimit: 15,
      whatsappFree: 500,
      extraCost: '₹1.20',
      support: 'Email + Chat Support',
      color: 'from-blue-500 to-cyan-500',
    },
    growth: {
      name: 'Growth',
      price: '₹2,999/month',
      yearlyPrice: '₹30,590/year',
      staffLimit: 25,
      whatsappFree: 1500,
      extraCost: '₹1.00',
      support: 'Priority Support',
      color: 'from-purple-500 to-pink-500',
    },
    business: {
      name: 'Business',
      price: '₹5,999/month',
      yearlyPrice: '₹61,090/year',
      staffLimit: 40,
      whatsappFree: 3000,
      extraCost: '₹0.85',
      support: 'Dedicated Account Manager',
      color: 'from-orange-500 to-red-500',
    },
    enterprise: {
      name: 'Enterprise',
      price: '₹12,000+/month',
      yearlyPrice: '₹1,20,000+/year',
      staffLimit: 999,
      whatsappFree: 99999,
      extraCost: 'Custom',
      support: '24/7 Support + Custom Integrations',
      color: 'from-indigo-500 to-purple-600',
    },
    trial: {
      name: 'Trial',
      price: 'Free',
      yearlyPrice: 'Free',
      staffLimit: 10,
      whatsappFree: 100,
      extraCost: 'N/A',
      support: 'Email Support',
      color: 'from-gray-500 to-gray-600',
    },
  };

  useEffect(() => {
    loadCompanyData();
  }, [companyId]);

  const loadCompanyData = async () => {
    setLoading(true);

    // Load company details
    const { data: companyData } = await supabase
      .from('companies')
      .select('*')
      .eq('id', companyId)
      .single();

    if (companyData) {
      setCompany(companyData);
      setEditForm({
        name: companyData.name,
        email: companyData.email,
        phone: companyData.phone,
        address: companyData.address,
        plan_type: companyData.plan_type,
        max_staff: companyData.max_staff,
        voxbay_enabled: companyData.voxbay_enabled || false,
        voxbay_access_token: companyData.voxbay_access_token || '',
      });
    }

    // Load users
    const { data: usersData } = await supabase
      .from('users')
      .select('*')
      .eq('company_id', companyId)
      .order('created_at', { ascending: false });

    setUsers(usersData || []);

    // Load leads
    const { data: leadsData } = await supabase
      .from('leads')
      .select('*')
      .eq('company_id', companyId)
      .order('created_at', { ascending: false });

    setLeads(leadsData || []);

    // Load call logs
    const { data: callLogsData } = await supabase
      .from('call_logs')
      .select('*')
      .eq('company_id', companyId)
      .order('created_at', { ascending: false });

    setCallLogs(callLogsData || []);

    // Load performance metrics
    const { data: metricsData } = await supabase
      .from('performance_metrics')
      .select('*')
      .eq('company_id', companyId)
      .order('date', { ascending: true });

    setMetrics(metricsData || []);

    setLoading(false);
  };

  const handleSaveCompany = async () => {
    const { error } = await supabase
      .from('companies')
      .update(editForm)
      .eq('id', companyId);

    if (!error) {
      setEditMode(false);
      loadCompanyData();
    }
  };

  const downloadReport = () => {
    // Generate CSV report
    const csvData = generateReportData();
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${company?.name}_report_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
  };

  const generateReportData = () => {
    let csv = 'Company Report\n\n';
    csv += `Company Name,${company?.name}\n`;
    csv += `Plan,${company?.plan_type}\n`;
    csv += `Total Staff,${users.length}\n`;
    csv += `Total Leads,${leads.length}\n`;
    csv += `Total Calls,${callLogs.length}\n\n`;

    csv += 'Staff Performance\n';
    csv += 'Name,Email,Role,Leads Assigned,Calls Made\n';
    users.forEach((user) => {
      const userLeads = leads.filter((l) => l.assigned_to === user.id).length;
      const userCalls = callLogs.filter((c) => c.user_id === user.id).length;
      csv += `${user.full_name},${user.email},${user.role},${userLeads},${userCalls}\n`;
    });

    return csv;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading company data...</p>
        </div>
      </div>
    );
  }

  if (!company) {
    return <div>Company not found</div>;
  }

  const stats = {
    totalLeads: leads.length,
    convertedLeads: leads.filter((l) => l.status === 'converted').length,
    totalCalls: callLogs.length,
    totalStaff: users.length,
    managers: users.filter((u) => u.role === 'manager').length,
    staff: users.filter((u) => u.role === 'staff').length,
  };

  // Prepare chart data
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = format(subDays(new Date(), 6 - i), 'MMM dd');
    const dateStr = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
    const dayLeads = leads.filter((l) => l.created_at.startsWith(dateStr)).length;
    const dayCalls = callLogs.filter((c) => c.created_at.startsWith(dateStr)).length;
    return { date, leads: dayLeads, calls: dayCalls };
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600 dark:text-gray-400" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{company.name}</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Company Dashboard</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowUpgradeModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-2 rounded-lg transition-all transform hover:scale-105 shadow-lg"
          >
            <TrendingUp className="w-4 h-4" />
            Upgrade Plan
          </button>
          <button
            onClick={downloadReport}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            Download Report
          </button>
          <button
            onClick={() => setEditMode(!editMode)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Edit className="w-4 h-4" />
            {editMode ? 'Cancel Edit' : 'Edit Company'}
          </button>
        </div>
      </div>

      {/* Edit Form */}
      {editMode && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Edit Company Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Company Name
              </label>
              <input
                type="text"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email
              </label>
              <input
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Phone
              </label>
              <input
                type="text"
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Address
              </label>
              <input
                type="text"
                value={editForm.address}
                onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Plan Type
              </label>
              <select
                value={editForm.plan_type}
                onChange={(e) => {
                  const newPlan = e.target.value as Company['plan_type'];
                  const planInfo = planDetails[newPlan as keyof typeof planDetails];
                  setEditForm({
                    ...editForm,
                    plan_type: newPlan,
                    max_staff: planInfo?.staffLimit || editForm.max_staff,
                  });
                }}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="trial">Trial (10 staff)</option>
                <option value="starter">Starter (15 staff) - ₹1,499/mo</option>
                <option value="growth">Growth (25 staff) - ₹2,999/mo</option>
                <option value="business">Business (40 staff) - ₹5,999/mo</option>
                <option value="enterprise">Enterprise (Custom) - ₹12,000+/mo</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Max Staff
                {editForm.plan_type === 'enterprise' && (
                  <span className="text-blue-600 dark:text-blue-400 text-xs ml-2">
                    (Custom - Set any number)
                  </span>
                )}
              </label>
              <input
                type="number"
                value={editForm.max_staff}
                onChange={(e) => setEditForm({ ...editForm, max_staff: parseInt(e.target.value) || 0 })}
                disabled={editForm.plan_type !== 'enterprise'}
                className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white ${
                  editForm.plan_type !== 'enterprise' ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                min="1"
              />
              {editForm.plan_type !== 'enterprise' && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Staff limit is fixed for this plan. Choose Enterprise for custom limits.
                </p>
              )}
            </div>
          </div>

          {/* Voxbay Call Recording Settings */}
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Phone className="w-5 h-5 text-green-600" />
              Voxbay Call Recording Settings
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Enable Call Recording
                  </label>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Enable Voxbay call recording for this company
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditForm({ ...editForm, voxbay_enabled: !editForm.voxbay_enabled })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    editForm.voxbay_enabled ? 'bg-green-600' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      editForm.voxbay_enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Voxbay Access Token
                </label>
                <input
                  type="password"
                  value={editForm.voxbay_access_token}
                  onChange={(e) => setEditForm({ ...editForm, voxbay_access_token: e.target.value })}
                  placeholder="Enter Voxbay API access token"
                  disabled={!editForm.voxbay_enabled}
                  className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white ${
                    !editForm.voxbay_enabled ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  API token from Voxbay for call recording integration
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={handleSaveCompany}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Total Leads</p>
              <p className="text-3xl font-bold mt-1">{stats.totalLeads}</p>
              <p className="text-blue-100 text-xs mt-1">{stats.convertedLeads} converted</p>
            </div>
            <TrendingUp className="w-10 h-10 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Total Calls</p>
              <p className="text-3xl font-bold mt-1">{stats.totalCalls}</p>
            </div>
            <Phone className="w-10 h-10 text-purple-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Total Staff</p>
              <p className="text-3xl font-bold mt-1">{stats.totalStaff}</p>
              <p className="text-green-100 text-xs mt-1">
                {stats.managers} managers, {stats.staff} staff
              </p>
            </div>
            <Users className="w-10 h-10 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">Plan</p>
              <p className="text-2xl font-bold mt-1 capitalize">{company.plan_type}</p>
              <p className="text-orange-100 text-xs mt-1">Max {company.max_staff} staff</p>
            </div>
            <Building2 className="w-10 h-10 text-orange-200" />
          </div>
        </div>
      </div>

      {/* Plan Details Card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Current Plan Details</h3>
          <div className={`px-4 py-2 rounded-lg bg-gradient-to-r ${planDetails[company.plan_type as keyof typeof planDetails]?.color || 'from-gray-500 to-gray-600'} text-white font-bold text-lg shadow-lg`}>
            {planDetails[company.plan_type as keyof typeof planDetails]?.name || company.plan_type.toUpperCase()}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Pricing */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
            <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold mb-2">💰 Pricing</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {planDetails[company.plan_type as keyof typeof planDetails]?.price || 'Custom'}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Yearly: {planDetails[company.plan_type as keyof typeof planDetails]?.yearlyPrice || 'Custom'}
            </p>
          </div>

          {/* Staff Limit */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
            <p className="text-sm text-purple-600 dark:text-purple-400 font-semibold mb-2">👥 Staff Limit</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {company.max_staff} {company.max_staff >= 999 ? '(Unlimited)' : 'Staff'}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Currently using: {stats.totalStaff} / {company.max_staff}
            </p>
            <div className="mt-2 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-purple-600 h-2 rounded-full transition-all"
                style={{ width: `${Math.min((stats.totalStaff / company.max_staff) * 100, 100)}%` }}
              ></div>
            </div>
          </div>

          {/* WhatsApp Free Messages */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg p-4 border border-green-200 dark:border-green-700">
            <p className="text-sm text-green-600 dark:text-green-400 font-semibold mb-2">💬 WhatsApp Free</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {planDetails[company.plan_type as keyof typeof planDetails]?.whatsappFree.toLocaleString() || 'Custom'}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Extra: {planDetails[company.plan_type as keyof typeof planDetails]?.extraCost || 'Custom'} per message
            </p>
          </div>

          {/* Support */}
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-lg p-4 border border-orange-200 dark:border-orange-700">
            <p className="text-sm text-orange-600 dark:text-orange-400 font-semibold mb-2">🎧 Support</p>
            <p className="text-base font-semibold text-gray-900 dark:text-white">
              {planDetails[company.plan_type as keyof typeof planDetails]?.support || 'Custom Support'}
            </p>
          </div>

          {/* Trial End Date */}
          {company.trial_ends_at && (
            <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 rounded-lg p-4 border border-red-200 dark:border-red-700">
              <p className="text-sm text-red-600 dark:text-red-400 font-semibold mb-2">⏰ Trial Ends</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {new Date(company.trial_ends_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {Math.ceil(
                  (new Date(company.trial_ends_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                )}{' '}
                days remaining
              </p>
            </div>
          )}

          {/* Created Date */}
          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20 rounded-lg p-4 border border-indigo-200 dark:border-indigo-700">
            <p className="text-sm text-indigo-600 dark:text-indigo-400 font-semibold mb-2">📅 Member Since</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {new Date(company.created_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {Math.floor((new Date().getTime() - new Date(company.created_at).getTime()) / (1000 * 60 * 60 * 24))}{' '}
              days ago
            </p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Leads Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={last7Days}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="leads" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Calls Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={last7Days}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="calls" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Staff List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Staff Members</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Name
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Email
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Role
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Leads
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Calls
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Joined
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const userLeads = leads.filter((l) => l.assigned_to === user.id).length;
                const userCalls = callLogs.filter((c) => c.user_id === user.id).length;
                return (
                  <tr
                    key={user.id}
                    className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  >
                    <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">
                      {user.full_name}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                      {user.email}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          user.role === 'manager'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">{userLeads}</td>
                    <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">{userCalls}</td>
                    <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upgrade Plan Modal */}
      {showUpgradeModal && (
        <UpgradePlanModal
          company={company}
          onClose={() => setShowUpgradeModal(false)}
          onUpgrade={() => {
            loadCompanyData();
          }}
        />
      )}
    </div>
  );
};


import { useState, useEffect } from 'react';
import { supabase, Company } from '../lib/supabase';
import { Search, Building2, Users, Calendar, TrendingUp, ChevronRight } from 'lucide-react';

interface CompaniesProps {
  onSelectCompany: (companyId: string) => void;
}

export const Companies = ({ onSelectCompany }: CompaniesProps) => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<Company[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    trial: 0,
    starter: 0,
    growth: 0,
    business: 0,
    enterprise: 0,
  });

  useEffect(() => {
    loadCompanies();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const filtered = companies.filter(
        (company) =>
          company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          company.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredCompanies(filtered);
    } else {
      setFilteredCompanies(companies);
    }
  }, [searchQuery, companies]);

  const loadCompanies = async () => {
    console.log('Loading companies...');
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('created_at', { ascending: false });

    console.log('Companies data:', data);
    console.log('Companies error:', error);

    if (error) {
      console.error('Error loading companies:', error);
      alert(`Error loading companies: ${error.message}`);
      return;
    }

    setCompanies(data || []);
    setFilteredCompanies(data || []);

    // Calculate stats
    const stats = {
      total: data?.length || 0,
      trial: data?.filter((c) => c.plan_type === 'trial').length || 0,
      starter: data?.filter((c) => c.plan_type === 'starter').length || 0,
      growth: data?.filter((c) => c.plan_type === 'growth').length || 0,
      business: data?.filter((c) => c.plan_type === 'business').length || 0,
      enterprise: data?.filter((c) => c.plan_type === 'enterprise').length || 0,
    };
    setStats(stats);
    setLoading(false);
  };

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'trial':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
      case 'starter':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'growth':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'business':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'enterprise':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading companies...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Companies</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Manage all E-CRM companies</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Total Companies</p>
              <p className="text-3xl font-bold mt-1">{stats.total}</p>
            </div>
            <Building2 className="w-10 h-10 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-gray-500 to-gray-600 rounded-xl p-6 text-white shadow-lg">
          <p className="text-gray-100 text-sm">🆓 Trial</p>
          <p className="text-2xl font-bold mt-1">{stats.trial}</p>
        </div>

        <div className="bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl p-6 text-white shadow-lg">
          <p className="text-blue-100 text-sm">🚀 Starter</p>
          <p className="text-2xl font-bold mt-1">{stats.starter}</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl p-6 text-white shadow-lg">
          <p className="text-purple-100 text-sm">📈 Growth</p>
          <p className="text-2xl font-bold mt-1">{stats.growth}</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl p-6 text-white shadow-lg">
          <p className="text-orange-100 text-sm">💼 Business</p>
          <p className="text-2xl font-bold mt-1">{stats.business}</p>
        </div>

        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
          <p className="text-indigo-100 text-sm">⭐ Enterprise</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.enterprise}</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search companies by name or email..."
          className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
        />
      </div>

      {/* Companies List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredCompanies.map((company) => (
          <div
            key={company.id}
            onClick={() => onSelectCompany(company.id)}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {company.name}
                  </h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${getPlanColor(
                      company.plan_type
                    )}`}
                  >
                    {company.plan_type === 'trial' && '🆓 '}
                    {company.plan_type === 'starter' && '🚀 '}
                    {company.plan_type === 'growth' && '📈 '}
                    {company.plan_type === 'business' && '💼 '}
                    {company.plan_type === 'enterprise' && '⭐ '}
                    {company.plan_type}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Building2 className="w-4 h-4" />
                    <span className="text-sm">{company.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Users className="w-4 h-4" />
                    <span className="text-sm">
                      Max {company.max_staff} staff
                      {company.max_staff >= 999 && ' (Unlimited)'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm">
                      Joined {new Date(company.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
            </div>
          </div>
        ))}
      </div>

      {filteredCompanies.length === 0 && (
        <div className="text-center py-12">
          <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">No companies found</p>
        </div>
      )}
    </div>
  );
};


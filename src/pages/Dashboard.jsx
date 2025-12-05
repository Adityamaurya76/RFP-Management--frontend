import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Users, 
  Mail, 
  TrendingUp,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { rfpAPI, vendorAPI } from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalRFPs: 0,
    totalVendors: 0,
    pendingProposals: 0,
    completedRFPs: 0
  });
  const [recentRFPs, setRecentRFPs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [rfpsRes, vendorsRes] = await Promise.all([
        rfpAPI.list(),
        vendorAPI.list()
      ]);
      
      const rfps = rfpsRes.data.data || [];
      const vendors = vendorsRes.data.data || [];
      
      setStats({
        totalRFPs: rfps.length,
        totalVendors: vendors.length,
        pendingProposals: rfps.filter(r => r.vendorsSent?.length > 0).length,
        completedRFPs: rfps.filter(r => r.status === 'completed').length
      });
      
      setRecentRFPs(rfps.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { 
      label: 'Total RFPs', 
      value: stats.totalRFPs, 
      icon: FileText, 
      color: 'purple',
      description: 'All created RFPs'
    },
    { 
      label: 'Active Vendors', 
      value: stats.totalVendors, 
      icon: Users, 
      color: 'green',
      description: 'Registered vendors'
    },
    { 
      label: 'RFPs Sent', 
      value: stats.pendingProposals, 
      icon: Mail, 
      color: 'orange',
      description: 'Awaiting responses'
    },
    { 
      label: 'Completed', 
      value: stats.completedRFPs, 
      icon: TrendingUp, 
      color: 'blue',
      description: 'Evaluated RFPs'
    },
  ];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back! Here's your RFP management overview.</p>
      </div>

      <div className="dashboard-stats">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="stat-card" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className={`stat-card-icon ${stat.color}`}>
                <Icon size={24} />
              </div>
              <div className="stat-card-value">{stat.value}</div>
              <div className="stat-card-label">{stat.label}</div>
            </div>
          );
        })}
      </div>
      <div className="recent-activity">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent RFPs</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/rfps')}>View All <ArrowRight size={16} /></button>
          </div>
          {recentRFPs.length > 0 ? (
            <div>
              {recentRFPs.map((rfp) => (
                <div key={rfp._id} className="activity-item" onClick={() => navigate(`/rfp/${rfp._id}`)} style={{ cursor: 'pointer' }}>
                  <div className="activity-icon" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--accent-primary)' }}>
                    <FileText size={20} />
                  </div>
                  <div className="activity-content">
                    <div className="activity-title">{rfp.title}</div>
                    <div className="activity-time">
                      <Clock size={14} style={{ display: 'inline', marginRight: '4px' }} />
                      {new Date(rfp.createdAt).toLocaleDateString()}
                      {rfp.vendorsSent?.length > 0 && (
                        <span style={{ marginLeft: '12px' }}>
                          <Mail size={14} style={{ display: 'inline', marginRight: '4px' }} />
                          Sent to {rfp.vendorsSent.length} vendors
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="badge badge-info">${rfp.budget?.toLocaleString()}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <FileText size={40} style={{ opacity: 0.3, marginBottom: '1rem' }} />
              <p style={{ color: 'var(--text-secondary)' }}>No RFPs created yet</p>
              <button className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }} onClick={() => navigate('/create-rfp')}>
                <Plus size={16} /> Create First RFP
              </button>
            </div>
          )}
        </div>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Quick Actions</h3>
          </div>
          
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <button className="btn btn-primary" onClick={() => navigate('/create-rfp')} style={{ justifyContent: 'flex-start' }}>
              <Plus size={20} /> Create New RFP
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/vendors')} style={{ justifyContent: 'flex-start' }}>
              <Users size={20} /> Manage Vendors
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/rfps')} style={{ justifyContent: 'flex-start' }}>
              <FileText size={20} /> View All RFPs
            </button>
          </div>
          <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
            <h4 style={{ fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--accent-secondary)' }}>
              💡 Pro Tip
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              Use natural language to describe your procurement needs. Our AI will automatically structure it into a professional RFP!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;



import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Plus, 
  Search,
  Calendar,
  DollarSign,
  Mail,
  ArrowRight,
  Filter
} from 'lucide-react';
import { rfpAPI } from '../services/api';

const RFPList = () => {
  const navigate = useNavigate();
  const [rfps, setRfps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchRFPs();
  }, []);

  const fetchRFPs = async () => {
    try {
      const res = await rfpAPI.list();
      setRfps(res.data.data || []);
    } catch (error) {
      console.error('Error fetching RFPs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRFPs = rfps.filter(rfp => 
    rfp.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rfp.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading RFPs...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">All RFPs</h1>
          <p className="page-subtitle">Manage and track all your procurement requests</p>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => navigate('/create-rfp')}
        >
          <Plus size={20} /> Create New RFP
        </button>
      </div>
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search 
              size={20} 
              style={{ 
                position: 'absolute', 
                left: '1rem', 
                top: '50%', 
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }} 
            />
            <input
              type="text"
              className="form-input"
              placeholder="Search RFPs by title or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '3rem' }}
            />
          </div>
          <button className="btn btn-secondary">
            <Filter size={18} /> Filters
          </button>
        </div>
      </div>
      {filteredRFPs.length > 0 ? (
        <div className="rfp-list">
          {filteredRFPs.map((rfp, index) => (
            <div 
              key={rfp._id} 
              className="rfp-list-item animate-fade-in"
              style={{ animationDelay: `${index * 0.05}s` }}
              onClick={() => navigate(`/rfp/${rfp._id}`)}
            >
              <div className="rfp-list-icon">
                <FileText size={24} />
              </div>
              
              <div className="rfp-list-info">
                <div className="rfp-list-title">{rfp.title}</div>
                <div className="rfp-list-meta">
                  <span>
                    <Calendar size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                    {new Date(rfp.createdAt).toLocaleDateString()}
                  </span>
                  <span>
                    <DollarSign size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                    ${rfp.budget?.toLocaleString() || 'N/A'}
                  </span>
                  {rfp.vendorsSent?.length > 0 && (
                    <span>
                      <Mail size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                      Sent to {rfp.vendorsSent.length} vendor(s)
                    </span>
                  )}
                </div>
              </div>

              <div className="rfp-list-actions">
                {rfp.vendorsSent?.length > 0 ? (
                  <span className="badge badge-success">Sent</span>
                ) : (
                  <span className="badge badge-warning">Draft</span>
                )}
                <button 
                  className="btn btn-ghost btn-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/rfp/${rfp._id}`);
                  }}
                >
                  View <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <FileText size={32} />
            </div>
            <h3 className="empty-state-title">No RFPs Found</h3>
            <p className="empty-state-text">
              {searchTerm 
                ? "No RFPs match your search criteria. Try a different search term."
                : "You haven't created any RFPs yet. Create your first one to get started!"}
            </p>
            {!searchTerm && (
              <button 
                className="btn btn-primary"
                onClick={() => navigate('/create-rfp')}
              >
                <Plus size={18} /> Create Your First RFP
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RFPList;



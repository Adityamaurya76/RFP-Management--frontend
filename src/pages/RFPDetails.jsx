import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  Package,
  DollarSign,
  Clock,
  Shield,
  CreditCard,
  Users,
  Send,
  FileText,
  BarChart3,
  Mail,
  Check,
  AlertCircle
} from 'lucide-react';
import { rfpAPI, vendorAPI } from '../services/api';

const RFPDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [rfp, setRfp] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [selectedVendors, setSelectedVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showVendorModal, setShowVendorModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [rfpRes, proposalsRes, vendorsRes] = await Promise.all([
        rfpAPI.getById(id),
        rfpAPI.getProposals(id),
        vendorAPI.list()
      ]);
      
      setRfp(rfpRes.data.data);
      setProposals(proposalsRes.data.data || []);
      setVendors(vendorsRes.data.data || []);
    } catch (error) {
      console.error('Error fetching RFP details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendToVendors = async () => {
    if (selectedVendors.length === 0) return;
    
    setSending(true);
    try {
      await rfpAPI.sendToVendors(id, selectedVendors);
      await fetchData();
      setShowVendorModal(false);
      setSelectedVendors([]);
    } catch (error) {
      console.error('Error sending RFP:', error);
    } finally {
      setSending(false);
    }
  };

  const toggleVendor = (vendorId) => {
    setSelectedVendors(prev => 
      prev.includes(vendorId) 
        ? prev.filter(vid => vid !== vendorId)
        : [...prev, vendorId]
    );
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading RFP details...</p>
      </div>
    );
  }

  if (!rfp) {
    return (
      <div className="card">
        <div className="empty-state">
          <AlertCircle size={48} style={{ color: 'var(--error)', marginBottom: '1rem' }} />
          <h3 className="empty-state-title">RFP Not Found</h3>
          <p className="empty-state-text">The requested RFP could not be found.</p>
          <button className="btn btn-primary" onClick={() => navigate('/rfps')}>
            <ArrowLeft size={18} /> Back to RFPs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <button className="btn btn-ghost" onClick={() => navigate('/rfps')}>
          <ArrowLeft size={20} />
        </button>
        <div style={{ flex: 1 }}>
          <h1 className="page-title" style={{ marginBottom: '0.25rem' }}>{rfp.title}</h1>
          <p className="page-subtitle">
            Created on {new Date(rfp.createdAt).toLocaleDateString()}
            {rfp.vendorsSent?.length > 0 && (
              <span className="badge badge-success" style={{ marginLeft: '1rem' }}>
                Sent to {rfp.vendorsSent.length} vendor(s)
              </span>
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={() => setShowVendorModal(true)}>
            <Send size={18} /> Send to Vendors
          </button>
          {proposals.length > 0 && (
            <button className="btn btn-primary" onClick={() => navigate(`/rfp/${id}/compare`)}>
              <BarChart3 size={18} /> Compare Proposals
            </button>
          )}
        </div>
      </div>

      <div className="rfp-details-grid">
        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-header">
              <h3 className="card-title">
                <FileText size={20} style={{ marginRight: '8px' }} />
                RFP Details
              </h3>
            </div>
            
            <div className="rfp-field">
              <div className="rfp-field-label">Description</div>
              <div className="rfp-field-value">{rfp.description}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
              <div className="rfp-field">
                <div className="rfp-field-label">
                  <DollarSign size={14} style={{ marginRight: '6px' }} /> Budget
                </div>
                <div className="rfp-field-value" style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--success)' }}>
                  ${rfp.budget?.toLocaleString()}
                </div>
              </div>

              <div className="rfp-field">
                <div className="rfp-field-label">
                  <Clock size={14} style={{ marginRight: '6px' }} /> Delivery Timeline
                </div>
                <div className="rfp-field-value" style={{ fontSize: '1.1rem', fontWeight: '500' }}>
                  {rfp.deliveryTimeline}
                </div>
              </div>

              <div className="rfp-field">
                <div className="rfp-field-label">
                  <Shield size={14} style={{ marginRight: '6px' }} /> Warranty
                </div>
                <div className="rfp-field-value">{rfp.warranty}</div>
              </div>

              <div className="rfp-field">
                <div className="rfp-field-label">
                  <CreditCard size={14} style={{ marginRight: '6px' }} /> Payment Terms
                </div>
                <div className="rfp-field-value">{rfp.paymentTerms}</div>
              </div>
            </div>
          </div>

          {/* Items */}
          {rfp.items?.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">
                  <Package size={20} style={{ marginRight: '8px' }} />
                  Required Items ({rfp.items.length})
                </h3>
              </div>
              
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Item Name</th>
                      <th>Quantity</th>
                      <th>Specifications</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rfp.items.map((item, idx) => (
                      <tr key={idx}>
                        <td>{idx + 1}</td>
                        <td style={{ fontWeight: '500' }}>{item.name}</td>
                        <td>
                          <span className="badge badge-info">{item.quantity}</span>
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>{item.specs}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar - Proposals */}
        <div>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">
                <Mail size={20} style={{ marginRight: '8px' }} />
                Proposals ({proposals.length})
              </h3>
            </div>
            
            {proposals.length > 0 ? (
              <div>
                {proposals.map((proposal, idx) => (
                  <div 
                    key={proposal._id} 
                    style={{ 
                      padding: '1rem',
                      borderBottom: idx < proposals.length - 1 ? '1px solid var(--border-color)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: '500' }}>
                        {proposal.vendorEmail || `Vendor ${idx + 1}`}
                      </span>
                      {proposal.score && (
                        <span className="badge badge-success">Score: {proposal.score}</span>
                      )}
                    </div>
                    
                    {proposal.parsedData && (
                      <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        <div>Price: ${proposal.parsedData.totalPrice?.toLocaleString() || 'N/A'}</div>
                        <div>Delivery: {proposal.parsedData.deliveryDays || 'N/A'} days</div>
                      </div>
                    )}
                  </div>
                ))}
                
                <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
                  <button 
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => navigate(`/rfp/${id}/compare`)}
                  >
                    <BarChart3 size={18} /> Compare All Proposals
                  </button>
                </div>
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <Mail size={32} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  No proposals received yet.
                  {rfp.vendorsSent?.length === 0 && ' Send this RFP to vendors to start receiving proposals.'}
                </p>
              </div>
            )}
          </div>
          {rfp.vendorsSent?.length > 0 && (
            <div className="card" style={{ marginTop: '1.5rem' }}>
              <div className="card-header">
                <h3 className="card-title">
                  <Users size={20} style={{ marginRight: '8px' }} />
                  Sent To
                </h3>
              </div>
              <div>
                {rfp.vendorsSent.map((vendorId, idx) => {
                  const vendor = vendors.find(v => v._id === vendorId);
                  return (
                    <div 
                      key={vendorId}
                      style={{ 
                        padding: '0.75rem 0',
                        borderBottom: idx < rfp.vendorsSent.length - 1 ? '1px solid var(--border-color)' : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem'
                      }}
                    >
                      <Check size={16} style={{ color: 'var(--success)' }} />
                      <div>
                        <div style={{ fontWeight: '500' }}>{vendor?.name || 'Unknown Vendor'}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          {vendor?.email || vendorId}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
      {showVendorModal && (
        <div className="modal-overlay" onClick={() => setShowVendorModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Send RFP to Vendors</h3>
              <button className="modal-close" onClick={() => setShowVendorModal(false)}>
                ×
              </button>
            </div>
            
            <div className="modal-body">
              {vendors.length > 0 ? (
                <div className="vendor-selection">
                  {vendors.map((vendor) => (
                    <label  key={vendor._id} className={`vendor-checkbox ${selectedVendors.includes(vendor._id) ? 'selected' : ''}`}>
                      <input type="checkbox" checked={selectedVendors.includes(vendor._id)} onChange={() => toggleVendor(vendor._id)}/>
                      <div className="vendor-checkbox-mark">
                        {selectedVendors.includes(vendor._id) && <Check size={14} />}
                      </div>
                      <div className="vendor-checkbox-info">
                        <div className="vendor-checkbox-name">{vendor.name}</div>
                        <div className="vendor-checkbox-email">{vendor.email}</div>
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="empty-state" style={{ padding: '1rem' }}>
                  <p style={{ color: 'var(--text-secondary)' }}> No vendors available. Add vendors first.</p>
                  <button className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }} onClick={() => navigate('/vendors')}>
                    Add Vendors
                  </button>
                </div>
              )}
            </div>
            
            {vendors.length > 0 && (
              <div className="modal-footer">
                <button 
                  className="btn btn-secondary"
                  onClick={() => setShowVendorModal(false)}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-success"
                  onClick={handleSendToVendors}
                  disabled={selectedVendors.length === 0 || sending}
                >
                  {sending ? 'Sending...' : `Send to ${selectedVendors.length} Vendor(s)`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RFPDetails;



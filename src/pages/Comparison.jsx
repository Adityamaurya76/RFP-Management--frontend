import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  Trophy,
  DollarSign,
  Clock,
  Shield,
  CreditCard,
  Star,
  AlertCircle,
  RefreshCw,
  CheckCircle,
  TrendingUp
} from 'lucide-react';
import { rfpAPI } from '../services/api';

const Comparison = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [rfp, setRfp] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchComparison();
  }, [id]);

  const fetchComparison = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const [rfpRes, comparisonRes] = await Promise.all([
        rfpAPI.getById(id),
        rfpAPI.compare(id)
      ]);
      
      setRfp(rfpRes.data.data);
      setComparison(comparisonRes.data.data);
    } catch (err) {
      console.error('Error fetching comparison:', err);
      setError(err.response?.data?.message || 'Failed to load comparison data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>AI is analyzing proposals...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="animate-fade-in">
        <button 
          className="btn btn-ghost"
          onClick={() => navigate(`/rfp/${id}`)}
          style={{ marginBottom: '1rem' }}
        >
          <ArrowLeft size={20} /> Back to RFP
        </button>
        
        <div className="card">
          <div className="empty-state">
            <AlertCircle size={48} style={{ color: 'var(--warning)', marginBottom: '1rem' }} />
            <h3 className="empty-state-title">Cannot Compare Proposals</h3>
            <p className="empty-state-text">{error}</p>
            <button className="btn btn-primary" onClick={fetchComparison}>
              <RefreshCw size={18} /> Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'var(--success)';
    if (score >= 60) return 'var(--warning)';
    return 'var(--error)';
  };

  const recommendedVendor = comparison?.vendors?.reduce((prev, current) => 
    (prev.score > current.score) ? prev : current
  , { score: 0 });

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          className="btn btn-ghost"
          onClick={() => navigate(`/rfp/${id}`)}
        >
          <ArrowLeft size={20} />
        </button>
        <div style={{ flex: 1 }}>
          <h1 className="page-title" style={{ marginBottom: '0.25rem' }}>Proposal Comparison</h1>
          <p className="page-subtitle">{rfp?.title}</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchComparison}>
          <RefreshCw size={18} /> Refresh Analysis
        </button>
      </div>

      {/* AI Recommendation */}
      {comparison?.recommendation && (
        <div className="recommendation-card" style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.5rem' }}>
            <div className="recommendation-icon">
              <Trophy size={28} />
            </div>
            <div style={{ flex: 1 }}>
              <h2 className="recommendation-title">AI Recommendation</h2>
              <p className="recommendation-text">{comparison.recommendation}</p>
            </div>
          </div>
        </div>
      )}

      {/* Summary */}
      {comparison?.summary && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <div className="card-header">
            <h3 className="card-title">
              <TrendingUp size={20} style={{ marginRight: '8px' }} />
              Analysis Summary
            </h3>
          </div>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7' }}>
            {comparison.summary}
          </p>
        </div>
      )}

      {/* Vendor Cards */}
      {comparison?.vendors?.length > 0 && (
        <div className="comparison-grid">
          {comparison.vendors.map((vendor, index) => {
            const isRecommended = vendor.vendorName === recommendedVendor?.vendorName;
            
            return (
              <div 
                key={index} 
                className={`vendor-card ${isRecommended ? 'recommended' : ''}`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="vendor-card-header">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="vendor-card-name">{vendor.vendorName || `Vendor ${index + 1}`}</span>
                      {isRecommended && (
                        <span className="badge badge-success">
                          <Trophy size={12} style={{ marginRight: '4px' }} /> Recommended
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="vendor-score">
                    <div 
                      className="vendor-score-value"
                      style={{ color: getScoreColor(vendor.score) }}
                    >
                      {vendor.score}
                    </div>
                    <div className="vendor-score-label">Score</div>
                  </div>
                </div>

                <div className="vendor-card-body">
                  <div className="vendor-metric">
                    <span className="vendor-metric-label">
                      <DollarSign size={16} style={{ marginRight: '6px' }} />
                      Total Price
                    </span>
                    <span className="vendor-metric-value" style={{ color: 'var(--success)' }}>
                      ${vendor.price?.toLocaleString() || 'N/A'}
                    </span>
                  </div>

                  <div className="vendor-metric">
                    <span className="vendor-metric-label">
                      <Clock size={16} style={{ marginRight: '6px' }} />
                      Delivery Time
                    </span>
                    <span className="vendor-metric-value">
                      {vendor.deliveryDays ? `${vendor.deliveryDays} days` : 'N/A'}
                    </span>
                  </div>

                  <div className="vendor-metric">
                    <span className="vendor-metric-label">
                      <Shield size={16} style={{ marginRight: '6px' }} />
                      Warranty
                    </span>
                    <span className="vendor-metric-value">
                      {vendor.warranty || 'N/A'}
                    </span>
                  </div>

                  {vendor.paymentTerms && (
                    <div className="vendor-metric">
                      <span className="vendor-metric-label">
                        <CreditCard size={16} style={{ marginRight: '6px' }} />
                        Payment Terms
                      </span>
                      <span className="vendor-metric-value">
                        {vendor.paymentTerms}
                      </span>
                    </div>
                  )}
                </div>

                {/* Score Bar */}
                <div style={{ padding: '0 1.5rem 1.5rem' }}>
                  <div style={{ 
                    height: '8px', 
                    background: 'var(--bg-tertiary)', 
                    borderRadius: '4px',
                    overflow: 'hidden'
                  }}>
                    <div style={{ 
                      width: `${vendor.score}%`, 
                      height: '100%', 
                      background: getScoreColor(vendor.score),
                      borderRadius: '4px',
                      transition: 'width 1s ease-out'
                    }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Comparison Table */}
      {comparison?.vendors?.length > 1 && (
        <div className="card" style={{ marginTop: '2rem' }}>
          <div className="card-header">
            <h3 className="card-title">
              <Star size={20} style={{ marginRight: '8px' }} />
              Side-by-Side Comparison
            </h3>
          </div>
          
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Metric</th>
                  {comparison.vendors.map((v, i) => (
                    <th key={i}>
                      {v.vendorName || `Vendor ${i + 1}`}
                      {v.vendorName === recommendedVendor?.vendorName && (
                        <Trophy size={14} style={{ marginLeft: '6px', color: 'var(--success)' }} />
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ fontWeight: '500' }}>Score</td>
                  {comparison.vendors.map((v, i) => (
                    <td key={i}>
                      <span 
                        className="badge"
                        style={{ 
                          background: `${getScoreColor(v.score)}20`, 
                          color: getScoreColor(v.score) 
                        }}
                      >
                        {v.score}/100
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td style={{ fontWeight: '500' }}>Price</td>
                  {comparison.vendors.map((v, i) => (
                    <td key={i} style={{ color: 'var(--success)', fontWeight: '600' }}>
                      ${v.price?.toLocaleString() || 'N/A'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td style={{ fontWeight: '500' }}>Delivery</td>
                  {comparison.vendors.map((v, i) => (
                    <td key={i}>{v.deliveryDays ? `${v.deliveryDays} days` : 'N/A'}</td>
                  ))}
                </tr>
                <tr>
                  <td style={{ fontWeight: '500' }}>Warranty</td>
                  {comparison.vendors.map((v, i) => (
                    <td key={i}>{v.warranty || 'N/A'}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* No Vendors */}
      {(!comparison?.vendors || comparison.vendors.length === 0) && (
        <div className="card">
          <div className="empty-state">
            <AlertCircle size={48} style={{ color: 'var(--warning)', marginBottom: '1rem' }} />
            <h3 className="empty-state-title">No Proposals to Compare</h3>
            <p className="empty-state-text">
              There are no proposals available for comparison. Wait for vendors to respond to your RFP.
            </p>
            <button 
              className="btn btn-primary"
              onClick={() => navigate(`/rfp/${id}`)}
            >
              <ArrowLeft size={18} /> Back to RFP
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Comparison;



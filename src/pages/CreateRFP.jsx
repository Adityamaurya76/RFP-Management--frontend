import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Send, 
  Bot, 
  User,
  CheckCircle,
  Package,
  DollarSign,
  Clock,
  Shield,
  CreditCard,
  Eye,
  Users,
  Check,
  ArrowRight
} from 'lucide-react';
import { rfpAPI, vendorAPI } from '../services/api';

const CreateRFP = () => {
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  
  const [messages, setMessages] = useState([
    {
      type: 'assistant',
      content: "Hello! I'm your RFP assistant. Describe what you want to procure in natural language, and I'll help you create a structured RFP.\n\nFor example:\n\"I need to procure laptops and monitors for our new office. Budget is $50,000 total. Need delivery within 30 days. We need 20 laptops with 16GB RAM and 15 monitors 27-inch. Payment terms should be net 30, and we need at least 1 year warranty.\""
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [generatedRFP, setGeneratedRFP] = useState(null);
  const [step, setStep] = useState('chat');
  const [vendors, setVendors] = useState([]);
  const [selectedVendors, setSelectedVendors] = useState([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (step === 'send') {
      fetchVendors();
    }
  }, [step]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchVendors = async () => {
    try {
      const res = await vendorAPI.list();
      setVendors(res.data.data || []);
    } catch (error) {
      console.error('Error fetching vendors:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setInput('');
    
    setMessages(prev => [...prev, { type: 'user', content: userMessage }]);
    setIsTyping(true);

    try {
      const res = await rfpAPI.generate(userMessage);
      const rfp = res.data.data;
      
      setGeneratedRFP(rfp);
      setMessages(prev => [...prev, {
        type: 'assistant',
        content: `I've created a structured RFP based on your description. Here's what I understood:\n\n📦 **${rfp.title}**\n💰 Budget: $${rfp.budget?.toLocaleString()}\n📅 Delivery: ${rfp.deliveryTimeline}\n🛡️ Warranty: ${rfp.warranty}\n💳 Payment: ${rfp.paymentTerms}\n\nClick "View Full RFP" to see all details and send it to vendors.`
      }]);
      setStep('preview');
    } catch (error) {
      setMessages(prev => [...prev, {
        type: 'assistant',
        content: "Sorry, I encountered an error while processing your request. Please try again or provide more details about your procurement needs."
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendToVendors = async () => {
    if (selectedVendors.length === 0) return;
    
    setSending(true);
    try {
      await rfpAPI.sendToVendors(generatedRFP._id, selectedVendors);
      setMessages(prev => [...prev, {
        type: 'assistant',
        content: `RFP has been sent to ${selectedVendors.length} vendor(s) successfully! 📧\n\nYou can track responses in the RFP details page.`
      }]);
      setStep('chat');
      setGeneratedRFP(null);
      setSelectedVendors([]);
      setTimeout(() => {
        navigate(`/rfp/${generatedRFP._id}`);
      }, 2000);
    } catch (error) {
      setMessages(prev => [...prev, {
        type: 'assistant',
        content: "Failed to send RFP to vendors. Please try again."
      }]);
    } finally {
      setSending(false);
    }
  };

  const toggleVendor = (vendorId) => {
    setSelectedVendors(prev => 
      prev.includes(vendorId) 
        ? prev.filter(id => id !== vendorId)
        : [...prev, vendorId]
    );
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Create RFP</h1>
        <p className="page-subtitle">Describe your procurement needs in natural language</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: generatedRFP ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
        <div className="chat-container">
          <div className="chat-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`chat-message ${msg.type}`}>
                <div className="chat-avatar">{msg.type === 'assistant' ? <Bot size={20} /> : <User size={20} />}</div>
                <div className="chat-bubble">
                  <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="chat-message assistant">
                <div className="chat-avatar">
                  <Bot size={20} />
                </div>
                <div className="chat-bubble">
                  <div className="typing-indicator">
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-container">
            <form onSubmit={handleSubmit} className="chat-input-wrapper">
              <textarea
                ref={inputRef}
                className="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe what you want to procure..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                rows={1}
              />
              <button type="submit" className="chat-send-btn" disabled={!input.trim() || isTyping}><Send size={20} /></button>
            </form>
          </div>
        </div>
        {generatedRFP && (
          <div className="animate-slide-in">
            {step === 'preview' && (
              <div className="rfp-preview">
                <div className="rfp-preview-header">
                  <span className="rfp-preview-title">
                    <CheckCircle size={20} style={{ color: 'var(--success)', marginRight: '8px' }} />
                    Generated RFP
                  </span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/rfp/${generatedRFP._id}`)}>
                      <Eye size={16} /> View Details
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={() => setStep('send')}>
                      <Users size={16} /> Send to Vendors
                    </button>
                  </div>
                </div>
                <div className="rfp-preview-content">
                  <div className="rfp-field">
                    <div className="rfp-field-label">
                      <Package size={14} style={{ marginRight: '6px' }} /> Title
                    </div>
                    <div className="rfp-field-value" style={{ fontSize: '1.1rem', fontWeight: '600' }}>
                      {generatedRFP.title}
                    </div>
                  </div>

                  <div className="rfp-field">
                    <div className="rfp-field-label">Description</div>
                    <div className="rfp-field-value">{generatedRFP.description}</div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="rfp-field">
                      <div className="rfp-field-label">
                        <DollarSign size={14} style={{ marginRight: '6px' }} /> Budget
                      </div>
                      <div className="rfp-field-value" style={{ color: 'var(--success)', fontWeight: '600' }}>
                        ${generatedRFP.budget?.toLocaleString()}
                      </div>
                    </div>

                    <div className="rfp-field">
                      <div className="rfp-field-label">
                        <Clock size={14} style={{ marginRight: '6px' }} /> Delivery Timeline
                      </div>
                      <div className="rfp-field-value">{generatedRFP.deliveryTimeline}</div>
                    </div>

                    <div className="rfp-field">
                      <div className="rfp-field-label">
                        <Shield size={14} style={{ marginRight: '6px' }} /> Warranty
                      </div>
                      <div className="rfp-field-value">{generatedRFP.warranty}</div>
                    </div>

                    <div className="rfp-field">
                      <div className="rfp-field-label">
                        <CreditCard size={14} style={{ marginRight: '6px' }} /> Payment Terms
                      </div>
                      <div className="rfp-field-value">{generatedRFP.paymentTerms}</div>
                    </div>
                  </div>

                  {generatedRFP.items?.length > 0 && (
                    <div className="rfp-field">
                      <div className="rfp-field-label">
                        <Package size={14} style={{ marginRight: '6px' }} /> Items Required
                      </div>
                      <table className="rfp-items-table">
                        <thead>
                          <tr>
                            <th>Item</th>
                            <th>Qty</th>
                            <th>Specifications</th>
                          </tr>
                        </thead>
                        <tbody>
                          {generatedRFP.items.map((item, idx) => (
                            <tr key={idx}>
                              <td style={{ fontWeight: '500' }}>{item.name}</td>
                              <td>{item.quantity}</td>
                              <td style={{ color: 'var(--text-secondary)' }}>{item.specs}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 'send' && (
              <div className="rfp-preview">
                <div className="rfp-preview-header">
                  <span className="rfp-preview-title">
                    <Users size={20} style={{ color: 'var(--accent-primary)', marginRight: '8px' }} />
                    Select Vendors
                  </span>
                  <button className="btn btn-ghost btn-sm" onClick={() => setStep('preview')}>Back</button>
                </div>
                
                <div className="rfp-preview-content">
                  {vendors.length > 0 ? (
                    <>
                      <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Select vendors to receive this RFP:</p>
                      
                      <div className="vendor-selection">
                        {vendors.map((vendor) => (
                          <label key={vendor._id} className={`vendor-checkbox ${selectedVendors.includes(vendor._id) ? 'selected' : ''}`}>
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

                      <button className="btn btn-success" style={{ width: '100%', marginTop: '1.5rem' }} onClick={handleSendToVendors} disabled={selectedVendors.length === 0 || sending}>
                        {sending ? (
                          <>Sending...</>
                        ) : (
                          <>
                            <Send size={18} />
                            Send RFP to {selectedVendors.length} Vendor{selectedVendors.length !== 1 ? 's' : ''}
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <div className="empty-state" style={{ padding: '2rem' }}>
                      <Users size={40} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                      <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                        No vendors found. Add vendors first.
                      </p>
                      <button className="btn btn-primary btn-sm" onClick={() => navigate('/vendors')}>Add Vendors <ArrowRight size={16} /></button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateRFP;



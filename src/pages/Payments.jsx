import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import { getPayments, addPayment, getCenters } from '../services/centers';
import { validatePaymentForm } from '../services/centers';
import { formatDate, formatCurrency } from '../utils/helpers';
import './Payments.css';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    center_id: '',
    amount: '',
    days_added: 30,
    description: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const fetchPayments = useCallback(async () => {
    try {
      console.log('🔄 Fetching payments...');
      setLoading(true);
      setError(null);
      const response = await getPayments();
      
      console.log('💰 Payments API response:', response);
      
      if (response.success) {
        const items = response.data.data?.items || response.data.items || [];
        console.log('✅ Payments loaded successfully:', items);
        setPayments(items);
      } else {
        console.error('❌ Failed to load payments:', response.error);
        setError(response.error);
      }
    } catch (err) {
      console.error('❌ Payments fetch error:', err);
      setError('Failed to load payments');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCenters = useCallback(async () => {
    try {
      console.log('🏢 Fetching centers for payments...');
      const response = await getCenters({ size: 1000 });
      console.log('🏢 Centers for payments response:', response);
      if (response.success) {
        const items = response.data.data?.items || response.data.items || [];
        console.log('✅ Centers for payments loaded:', items);
        setCenters(items);
      }
    } catch (err) {
      console.error('Failed to load centers:', err);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
    fetchCenters();
  }, [fetchPayments, fetchCenters]);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    
    const validation = validatePaymentForm(formData);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    const response = await addPayment({
      ...formData,
      amount: parseFloat(formData.amount)
    });
    
    if (response.success) {
      setShowAddModal(false);
      setFormData({ center_id: '', amount: '', days_added: 30, description: '' });
      setFormErrors({});
      fetchPayments();
    } else {
      setFormErrors({ general: response.error });
    }
    
    setSubmitting(false);
  };

  if (loading) {
    return (
      <Layout title="Payments">
        <div className="loading">Loading...</div>
      </Layout>
    );
  }

  return (
    <Layout title="Payments">
      <div className="payments">
        <div className="page-header">
          <button 
            onClick={() => setShowAddModal(true)}
            className="add-btn"
          >
            Add Payment
          </button>
        </div>

        {error && (
          <div className="error">
            <p>{error}</p>
            <button onClick={fetchPayments} className="retry-btn">Retry</button>
          </div>
        )}

        {payments.length === 0 ? (
          <div className="empty-state">
            <p>No payments found.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="simple-table">
              <thead>
                <tr>
                  <th>Center</th>
                  <th>Amount</th>
                  <th>Days Added</th>
                  <th>Date</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(payment => (
                  <tr key={payment.id}>
                    <td>{payment.center_title || `Center #${payment.center_id}`}</td>
                    <td>{formatCurrency(payment.amount)}</td>
                    <td>{payment.days_added} days</td>
                    <td>{formatDate(payment.created_at)}</td>
                    <td>{payment.description || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showAddModal && (
          <div className="modal">
            <div className="modal-content">
              <h2>Add Payment</h2>
              
              {formErrors.general && (
                <div className="error-message">{formErrors.general}</div>
              )}

              <form onSubmit={handleAddSubmit}>
                <div className="form-group">
                  <label>Learning Center</label>
                  <select
                    value={formData.center_id}
                    onChange={(e) => setFormData({...formData, center_id: e.target.value})}
                    autoComplete="off"
                    required
                  >
                    <option value="">Select a center</option>
                    {centers.map(center => (
                      <option key={center.id} value={center.id}>
                        {center.title}
                      </option>
                    ))}
                  </select>
                  {formErrors.center_id && <span className="field-error">{formErrors.center_id}</span>}
                </div>

                <div className="form-group">
                  <label>Amount (UZS)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: e.target.value})}
                    autoComplete="off"
                    required
                  />
                  {formErrors.amount && <span className="field-error">{formErrors.amount}</span>}
                </div>

                <div className="form-group">
                  <label>Days to Add</label>
                  <input
                    type="number"
                    value={formData.days_added}
                    onChange={(e) => setFormData({...formData, days_added: parseInt(e.target.value)})}
                    min="1"
                    max="365"
                    autoComplete="off"
                    required
                  />
                  {formErrors.days_added && <span className="field-error">{formErrors.days_added}</span>}
                </div>

                <div className="form-group">
                  <label>Description (Optional)</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    rows="3"
                    autoComplete="off"
                  />
                </div>

                <div className="modal-actions">
                  <button type="button" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting}>
                    {submitting ? 'Adding...' : 'Add Payment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Payments;
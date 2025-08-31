import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { getCenters, createCenter, updateCenterStatus, deleteCenter, changeCenterPassword, changeCenterStudentLimit } from '../services/centers';
import { validateCenterForm } from '../services/centers';
import { formatDate } from '../utils/helpers';
import './Centers.css';

const Centers = () => {
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    owner_email: '',
    owner_password: '',
    student_limit: 50
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const fetchCenters = useCallback(async () => {
    try {
      console.log('🔄 Fetching centers...');
      setLoading(true);
      setError(null);
      
      const response = await getCenters();
      
      console.log('📊 Centers API response:', response);
      
      if (response.success) {
        const items = response.data.data?.items || response.data.items || [];
        console.log('✅ Centers loaded successfully:', items);
        console.log('📋 First center data structure:', items[0]);
        setCenters(items);
      } else {
        console.error('❌ Failed to load centers:', response.error);
        setError(response.error);
      }
    } catch (err) {
      console.error('❌ Centers fetch error:', err);
      setError('Failed to load centers');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCenters();
  }, [fetchCenters]);


  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    
    const validation = validateCenterForm(formData);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    const response = await createCenter(formData);
    
    if (response.success) {
      setShowCreateModal(false);
      setFormData({ title: '', owner_email: '', owner_password: '', student_limit: 50 });
      setFormErrors({});
      fetchCenters();
    } else {
      setFormErrors({ general: response.error });
    }
    
    setSubmitting(false);
  };

  const handleStatusToggle = async (centerId, currentStatus) => {
    const response = await updateCenterStatus(centerId, !currentStatus);
    if (response.success) {
      fetchCenters();
    }
  };

  const handleDelete = async (centerId) => {
    if (window.confirm('Are you sure you want to delete this center?')) {
      const response = await deleteCenter(centerId);
      if (response.success) {
        fetchCenters();
      }
    }
  };

  if (loading) {
    return (
      <Layout title="Learning Centers">
        <div className="loading">Loading...</div>
      </Layout>
    );
  }

  return (
    <Layout title="Learning Centers">
      <div className="centers">
        <div className="page-header">
          <button 
            onClick={() => setShowCreateModal(true)}
            className="create-btn"
          >
            Create Center
          </button>
        </div>

        {error && (
          <div className="error">
            <p>{error}</p>
            <button onClick={fetchCenters} className="retry-btn">Retry</button>
          </div>
        )}

        {centers.length === 0 ? (
          <div className="empty-state">
            <p>No learning centers found.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="simple-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Students</th>
                  <th>Days Left</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {centers.map(center => (
                  <tr key={center.id}>
                    <td>
                      <Link to={`/centers/${center.id}`} className="center-link">
                        {center.title}
                      </Link>
                    </td>
                    <td>{center.student_count || 0}/{center.student_limit || 0}</td>
                    <td>{center.days_remaining}</td>
                    <td>
                      <span className={`status ${center.is_active ? 'active' : 'inactive'}`}>
                        {center.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{formatDate(center.created_at)}</td>
                    <td>
                      <Link
                        to={`/centers/${center.id}`}
                        className="view-details-btn"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showCreateModal && (
          <div className="modal">
            <div className="modal-content">
              <h2>Create New Center</h2>
              
              {formErrors.general && (
                <div className="error-message">{formErrors.general}</div>
              )}

              <form onSubmit={handleCreateSubmit}>
                <div className="form-group">
                  <label>Center Name</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    autoComplete="off"
                    required
                  />
                  {formErrors.title && <span className="field-error">{formErrors.title}</span>}
                </div>

                <div className="form-group">
                  <label>Owner Email</label>
                  <input
                    type="email"
                    value={formData.owner_email}
                    onChange={(e) => setFormData({...formData, owner_email: e.target.value})}
                    autoComplete="off"
                    required
                  />
                  {formErrors.owner_email && <span className="field-error">{formErrors.owner_email}</span>}
                </div>

                <div className="form-group">
                  <label>Owner Password</label>
                  <div className="password-input-container">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={formData.owner_password}
                      onChange={(e) => setFormData({...formData, owner_password: e.target.value})}
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck="false"
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? '👁️' : '🙈'}
                    </button>
                  </div>
                  {formErrors.owner_password && <span className="field-error">{formErrors.owner_password}</span>}
                </div>

                <div className="form-group">
                  <label>Student Limit</label>
                  <input
                    type="number"
                    value={formData.student_limit}
                    onChange={(e) => setFormData({...formData, student_limit: parseInt(e.target.value)})}
                    min="1"
                    max="1000"
                    autoComplete="off"
                    required
                  />
                  {formErrors.student_limit && <span className="field-error">{formErrors.student_limit}</span>}
                </div>

                <div className="modal-actions">
                  <button type="button" onClick={() => setShowCreateModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting}>
                    {submitting ? 'Creating...' : 'Create'}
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

export default Centers;
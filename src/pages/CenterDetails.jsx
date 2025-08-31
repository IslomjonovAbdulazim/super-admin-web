import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { getCenterDetails, updateCenterStatus, extendCenter, deleteCenter, changeCenterPassword, changeCenterStudentLimit } from '../services/centers';
import { validateExtendForm, validatePasswordChangeForm, validateStudentLimitForm } from '../services/centers';
import { formatDate } from '../utils/helpers';
import './CenterDetails.css';

const CenterDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [center, setCenter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showStudentLimitModal, setShowStudentLimitModal] = useState(false);
  const [extendData, setExtendData] = useState({
    days: 30,
    reason: ''
  });
  const [passwordData, setPasswordData] = useState({
    new_password: ''
  });
  const [studentLimitData, setStudentLimitData] = useState({
    new_student_limit: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const fetchCenterDetails = useCallback(async () => {
    try {
      console.log('🔄 Fetching center details for ID:', id);
      setLoading(true);
      setError(null);
      const response = await getCenterDetails(id);
      
      console.log('🏢 Center details response:', response);
      
      if (response.success) {
        const centerData = response.data.data?.center || response.data.center || response.data;
        console.log('✅ Center details loaded:', centerData);
        setCenter(centerData);
      } else {
        console.error('❌ Failed to load center details:', response.error);
        setError(response.error);
      }
    } catch (err) {
      console.error('❌ Center details fetch error:', err);
      setError('Failed to load center details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCenterDetails();
  }, [fetchCenterDetails]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDropdown && !event.target.closest('.actions-dropdown')) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showDropdown]);

  const handleStatusToggle = async () => {
    const response = await updateCenterStatus(center.id, !center.is_active);
    if (response.success) {
      fetchCenterDetails();
    }
  };

  const handleExtendSubmit = async (e) => {
    e.preventDefault();
    
    const validation = validateExtendForm(extendData);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    const response = await extendCenter(center.id, extendData.days, extendData.reason);
    
    if (response.success) {
      setShowExtendModal(false);
      setExtendData({ days: 30, reason: '' });
      setFormErrors({});
      fetchCenterDetails();
    } else {
      setFormErrors({ general: response.error });
    }
    
    setSubmitting(false);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    const validation = validatePasswordChangeForm(passwordData);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    const response = await changeCenterPassword(center.id, passwordData.new_password);
    
    if (response.success) {
      setShowPasswordModal(false);
      setPasswordData({ new_password: '' });
      setFormErrors({});
      alert('Password changed successfully!');
    } else {
      setFormErrors({ general: response.error });
    }
    
    setSubmitting(false);
  };

  const handleStudentLimitSubmit = async (e) => {
    e.preventDefault();
    
    const validation = validateStudentLimitForm(studentLimitData);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    const response = await changeCenterStudentLimit(center.id, parseInt(studentLimitData.new_student_limit));
    
    if (response.success) {
      setShowStudentLimitModal(false);
      setStudentLimitData({ new_student_limit: '' });
      setFormErrors({});
      fetchCenterDetails();
    } else {
      setFormErrors({ general: response.error });
    }
    
    setSubmitting(false);
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this center?')) {
      const response = await deleteCenter(center.id);
      if (response.success) {
        navigate('/centers');
      }
    }
  };

  if (loading) {
    return (
      <Layout 
        title="Center Details" 
        breadcrumbs={[
          { name: 'Centers', href: '/centers' },
          { name: 'Loading...' }
        ]}
      >
        <div className="loading">Loading...</div>
      </Layout>
    );
  }

  if (error || !center) {
    return (
      <Layout 
        title="Center Details" 
        breadcrumbs={[
          { name: 'Centers', href: '/centers' },
          { name: 'Error' }
        ]}
      >
        <div className="error">
          <p>{error || 'Center not found'}</p>
          <button onClick={() => navigate('/centers')} className="back-btn">
            Back to Centers
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout 
      title="Center Details" 
      breadcrumbs={[
        { name: 'Centers', href: '/centers' },
        { name: center.title }
      ]}
    >
      <div className="center-details">
        <div className="detail-card">
          <div className="detail-header">
            <h2>{center.title}</h2>
            <span className={`status ${center.is_active ? 'active' : 'inactive'}`}>
              {center.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>

          <div className="detail-grid">
            <div className="detail-item">
              <label>Owner ID</label>
              <span>{center.owner_id}</span>
            </div>
            
            <div className="detail-item">
              <label>Student Limit</label>
              <span>{center.student_limit}</span>
            </div>
            
            <div className="detail-item">
              <label>Current Students</label>
              <span>{center.student_count}</span>
            </div>
            
            <div className="detail-item">
              <label>Days Remaining</label>
              <span className={center.days_remaining < 30 ? 'warning' : ''}>
                {center.days_remaining} days
              </span>
            </div>
            
            <div className="detail-item">
              <label>Created</label>
              <span>{formatDate(center.created_at)}</span>
            </div>
          </div>

          <div className="detail-actions">
            <div className="actions-dropdown">
              <button 
                className="dots-btn"
                onClick={() => setShowDropdown(!showDropdown)}
              >
                ⋮
              </button>
              
              {showDropdown && (
                <div className="dropdown-menu">
                  <button
                    onClick={() => {
                      handleStatusToggle();
                      setShowDropdown(false);
                    }}
                    className="dropdown-item"
                  >
                    {center.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  
                  <button
                    onClick={() => {
                      setShowExtendModal(true);
                      setShowDropdown(false);
                    }}
                    className="dropdown-item"
                  >
                    Extend Days
                  </button>
                  
                  <button
                    onClick={() => {
                      setStudentLimitData({ new_student_limit: center.student_limit || '' });
                      setShowStudentLimitModal(true);
                      setShowDropdown(false);
                    }}
                    className="dropdown-item"
                  >
                    Max Students
                  </button>
                  
                  <button
                    onClick={() => {
                      setShowPasswordModal(true);
                      setShowDropdown(false);
                    }}
                    className="dropdown-item"
                  >
                    Password Change
                  </button>
                  
                  <button
                    onClick={() => {
                      handleDelete();
                      setShowDropdown(false);
                    }}
                    className="dropdown-item delete"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {showExtendModal && (
          <div className="modal">
            <div className="modal-content">
              <h2>Extend Center Days</h2>
              
              {formErrors.general && (
                <div className="error-message">{formErrors.general}</div>
              )}

              <form onSubmit={handleExtendSubmit}>
                <div className="form-group">
                  <label>Days to Add</label>
                  <input
                    type="number"
                    value={extendData.days}
                    onChange={(e) => setExtendData({...extendData, days: parseInt(e.target.value)})}
                    min="1"
                    max="365"
                    autoComplete="off"
                    required
                  />
                  {formErrors.days && <span className="field-error">{formErrors.days}</span>}
                </div>

                <div className="form-group">
                  <label>Reason</label>
                  <textarea
                    value={extendData.reason}
                    onChange={(e) => setExtendData({...extendData, reason: e.target.value})}
                    rows="3"
                    autoComplete="off"
                    required
                  />
                  {formErrors.reason && <span className="field-error">{formErrors.reason}</span>}
                </div>

                <div className="modal-actions">
                  <button type="button" onClick={() => setShowExtendModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting}>
                    {submitting ? 'Extending...' : 'Extend'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showPasswordModal && (
          <div className="modal">
            <div className="modal-content">
              <h2>Change Center Password</h2>
              
              {formErrors.general && (
                <div className="error-message">{formErrors.general}</div>
              )}

              <form onSubmit={handlePasswordSubmit}>
                <div className="form-group">
                  <label>New Password</label>
                  <div className="password-input-container">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={passwordData.new_password}
                      onChange={(e) => setPasswordData({...passwordData, new_password: e.target.value})}
                      placeholder="Enter new password"
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck="false"
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? '👁️' : '🙈'}
                    </button>
                  </div>
                  {formErrors.new_password && <span className="field-error">{formErrors.new_password}</span>}
                </div>

                <div className="modal-actions">
                  <button type="button" onClick={() => {
                    setShowPasswordModal(false);
                    setPasswordData({ new_password: '' });
                    setFormErrors({});
                  }}>
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting}>
                    {submitting ? 'Changing...' : 'Change Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showStudentLimitModal && (
          <div className="modal">
            <div className="modal-content">
              <h2>Change Student Limit</h2>
              
              {formErrors.general && (
                <div className="error-message">{formErrors.general}</div>
              )}

              <form onSubmit={handleStudentLimitSubmit}>
                <div className="form-group">
                  <label>New Student Limit</label>
                  <input
                    type="number"
                    value={studentLimitData.new_student_limit}
                    onChange={(e) => setStudentLimitData({...studentLimitData, new_student_limit: e.target.value})}
                    min="1"
                    max="1000"
                    placeholder="Enter new student limit"
                    autoComplete="off"
                    required
                  />
                  {formErrors.new_student_limit && <span className="field-error">{formErrors.new_student_limit}</span>}
                  <small>Current limit: {center.student_limit} students</small>
                </div>

                <div className="modal-actions">
                  <button type="button" onClick={() => {
                    setShowStudentLimitModal(false);
                    setStudentLimitData({ new_student_limit: '' });
                    setFormErrors({});
                  }}>
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting}>
                    {submitting ? 'Updating...' : 'Update Limit'}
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

export default CenterDetails;
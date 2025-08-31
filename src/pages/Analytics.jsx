import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import { 
  getRevenueAnalytics, 
  getCenterAnalytics 
} from '../services/centers';
import { 
  formatCurrency,
  formatNumber
} from '../utils/helpers';
import { REVENUE_PERIODS, REVENUE_PERIOD_LABELS } from '../utils/constants';
import './Analytics.css';

const Analytics = () => {
  const [revenueData, setRevenueData] = useState(null);
  const [centerData, setCenterData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState(REVENUE_PERIODS.MONTHLY);

  const fetchAnalytics = useCallback(async () => {
    try {
      console.log('🔄 Fetching analytics...');
      setLoading(true);
      setError(null);

      const [revenueResponse, centerResponse] = await Promise.all([
        getRevenueAnalytics(selectedPeriod),
        getCenterAnalytics()
      ]);

      console.log('📈 Revenue analytics response:', revenueResponse);
      console.log('🏢 Center analytics response:', centerResponse);

      if (revenueResponse.success && centerResponse.success) {
        const revenueData = revenueResponse.data.data || revenueResponse.data;
        const centerData = centerResponse.data.data || centerResponse.data;
        
        console.log('✅ Revenue data processed:', revenueData);
        console.log('✅ Center data processed:', centerData);
        
        setRevenueData(revenueData);
        setCenterData(centerData);
      } else {
        console.error('❌ Analytics error:', revenueResponse.error || centerResponse.error);
        setError(revenueResponse.error || centerResponse.error || 'Failed to load analytics');
      }
    } catch (err) {
      console.error('❌ Analytics fetch error:', err);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  }, [selectedPeriod]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading) {
    return (
      <Layout title="Analytics">
        <div className="loading">Loading...</div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout title="Analytics">
        <div className="error">
          <p>{error}</p>
          <button onClick={fetchAnalytics} className="retry-btn">Retry</button>
        </div>
      </Layout>
    );
  }

  const { center_growth, status_distribution, student_distribution } = centerData || {};

  return (
    <Layout title="Analytics">
      <div className="analytics">
        <div className="page-header">
          <button onClick={fetchAnalytics} className="refresh-btn">
            Refresh Data
          </button>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Revenue</h3>
            <p className="stat-number">{formatCurrency(revenueData?.total_revenue || 0)}</p>
          </div>
          
          <div className="stat-card">
            <h3>Active Centers</h3>
            <p className="stat-number">{formatNumber(status_distribution?.active || 0)}</p>
          </div>
          
          <div className="stat-card">
            <h3>Total Centers</h3>
            <p className="stat-number">{formatNumber((status_distribution?.active || 0) + (status_distribution?.inactive || 0))}</p>
          </div>
          
          <div className="stat-card">
            <h3>Total Students</h3>
            <p className="stat-number">
              {formatNumber(student_distribution?.reduce((sum, item) => sum + item.students, 0) || 0)}
            </p>
          </div>
        </div>

        <div className="period-selector">
          {Object.entries(REVENUE_PERIOD_LABELS).map(([value, label]) => (
            <button
              key={value}
              className={`period-btn ${selectedPeriod === value ? 'active' : ''}`}
              onClick={() => setSelectedPeriod(value)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="charts-grid">
          <div className="chart-card">
            <h3>Revenue by Period</h3>
            {revenueData?.revenue_data?.length > 0 ? (
              <div className="simple-chart">
                {revenueData.revenue_data.slice(-10).map((item, index) => (
                  <div key={index} className="chart-item">
                    <div className="chart-label">{item.period}</div>
                    <div className="chart-value">{formatCurrency(item.revenue)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No revenue data available</p>
            )}
          </div>

          <div className="chart-card">
            <h3>Students by Center</h3>
            {student_distribution?.length > 0 ? (
              <div className="simple-chart">
                {student_distribution.slice(0, 8).map((item, index) => (
                  <div key={index} className="chart-item">
                    <div className="chart-label">{item.center}</div>
                    <div className="chart-value">{formatNumber(item.students)} students</div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No student data available</p>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Analytics;
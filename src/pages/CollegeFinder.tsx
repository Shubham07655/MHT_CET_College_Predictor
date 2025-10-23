import React, { useState, useEffect } from 'react';
import { Search, MapPin, GraduationCap, DollarSign, TrendingUp, Star } from 'lucide-react';
import { collegeAPI, College, CollegeSearchParams } from '../utils/api';

const CollegeFinder: React.FC = () => {
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useState<CollegeSearchParams>({
    percentile: 0,
    category: 'Open',
    region: '',
    branch: ''
  });

  const categories = ['Open', 'SC', 'ST', 'OBC'];
  const regions = ['Mumbai University', 'Pune University', 'Nagpur University', 'Other'];
  const branches = [
    'Computer Engineering',
    'Information Technology',
    'Mechanical Engineering',
    'Electronics and Telecommunication',
    'Civil Engineering',
    'Electrical Engineering'
  ];

  const handleSearch = async () => {
    if (searchParams.percentile <= 0) {
      setError('Please enter a valid percentile');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await collegeAPI.search(searchParams);
      setColleges(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to search colleges');
    } finally {
      setLoading(false);
    }
  };

  const calculateMatchPercentage = (college: College): number => {
    let score = 0;
    
    // Cutoff match (40% weight)
    if (searchParams.percentile >= college.cutoff_percentile) {
      score += 40;
    } else {
      const deficit = college.cutoff_percentile - searchParams.percentile;
      score += Math.max(0, 40 - (deficit / 10) * 5);
    }

    // Category match (30% weight)
    if (searchParams.category === college.category) {
      score += 30;
    }

    // Region match (20% weight)
    if (!searchParams.region || searchParams.region === college.region) {
      score += 20;
    }

    // Branch match (10% weight)
    if (!searchParams.branch || searchParams.branch === college.branch) {
      score += 10;
    }

    return Math.round(score);
  };

  const getCollegeImage = (imageUrls: string): string => {
    try {
      const urls = JSON.parse(imageUrls);
      return urls[0] || 'https://images.pexels.com/photos/1438081/pexels-photo-1438081.jpeg?auto=compress&cs=tinysrgb&w=400';
    } catch {
      return 'https://images.pexels.com/photos/1438081/pexels-photo-1438081.jpeg?auto=compress&cs=tinysrgb&w=400';
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <div className="glass-card">
        <h1 className="text-center mb-2" style={{ 
          fontFamily: 'Space Grotesk, sans-serif', 
          fontSize: '2.5rem', 
          fontWeight: 700,
          background: 'linear-gradient(135deg, #ffffff 0%, #e2e8f0 50%, #cbd5e1 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          College Finder
        </h1>
        <p className="text-center text-secondary mb-2">
          Find the perfect engineering college based on your MHT-CET percentile and preferences
        </p>

        {/* Search Form */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          <div className="form-group">
            <label className="form-label">MHT-CET Percentile *</label>
            <input
              type="number"
              className="form-input"
              placeholder="Enter your percentile (e.g., 95.5)"
              value={searchParams.percentile || ''}
              onChange={(e) => setSearchParams({
                ...searchParams,
                percentile: parseFloat(e.target.value) || 0
              })}
              min="0"
              max="100"
              step="0.01"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Category *</label>
            <select
              className="form-select"
              value={searchParams.category}
              onChange={(e) => setSearchParams({
                ...searchParams,
                category: e.target.value
              })}
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Preferred Region</label>
            <select
              className="form-select"
              value={searchParams.region}
              onChange={(e) => setSearchParams({
                ...searchParams,
                region: e.target.value
              })}
            >
              <option value="">Any Region</option>
              {regions.map(region => (
                <option key={region} value={region}>{region}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Preferred Branch</label>
            <select
              className="form-select"
              value={searchParams.branch}
              onChange={(e) => setSearchParams({
                ...searchParams,
                branch: e.target.value
              })}
            >
              <option value="">Any Branch</option>
              {branches.map(branch => (
                <option key={branch} value={branch}>{branch}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-center">
          <button 
            onClick={handleSearch}
            disabled={loading}
            className="btn btn-primary"
            style={{ padding: '1rem 3rem', fontSize: '1.1rem' }}
          >
            <Search size={20} />
            {loading ? 'Searching...' : 'Find Colleges'}
          </button>
        </div>

        {error && (
          <div className="error">{error}</div>
        )}
      </div>

      {/* Results */}
      {colleges.length > 0 && (
        <div className="college-cards">
          {colleges.map((college) => {
            const matchPercentage = calculateMatchPercentage(college);
            return (
              <div key={college.id} className="college-card">
                <div className="college-header">
                  <img
                    src={getCollegeImage(college.image_urls)}
                    alt={college.college_name}
                    className="college-image"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.pexels.com/photos/1438081/pexels-photo-1438081.jpeg?auto=compress&cs=tinysrgb&w=400';
                    }}
                  />
                  <div className="college-info">
                    <h3>{college.college_name}</h3>
                    <p className="college-branch">{college.branch}</p>
                  </div>
                </div>

                <div className="college-details">
                  <div className="detail-item">
                    <span className="detail-label">Cutoff Percentile</span>
                    <span className="detail-value">{college.cutoff_percentile}%</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Category</span>
                    <span className={`category-badge category-${college.category.toLowerCase()}`}>
                      {college.category}
                    </span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">
                      <MapPin size={12} style={{ marginRight: '4px' }} />
                      Region
                    </span>
                    <span className="detail-value">{college.region}</span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">
                      <DollarSign size={12} style={{ marginRight: '4px' }} />
                      Annual Fees
                    </span>
                    <span className="detail-value">₹{college.fees.toLocaleString()}</span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">
                      <TrendingUp size={12} style={{ marginRight: '4px' }} />
                      Median Package
                    </span>
                    <span className="detail-value">₹{college.median_package} LPA</span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">
                      <Star size={12} style={{ marginRight: '4px' }} />
                      Your Status
                    </span>
                    <span className="detail-value" style={{
                      color: searchParams.percentile >= college.cutoff_percentile ? '#22c55e' : '#ef4444'
                    }}>
                      {searchParams.percentile >= college.cutoff_percentile ? 'Eligible' : 'Not Eligible'}
                    </span>
                  </div>
                </div>

                <div className="match-score">
                  <span className="match-label">Match Score</span>
                  <span className="match-percentage">{matchPercentage}%</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && colleges.length === 0 && searchParams.percentile > 0 && (
        <div className="glass-card text-center">
          <h3 style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>No colleges found</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            Try adjusting your search criteria or consider different categories/regions.
          </p>
        </div>
      )}
    </div>
  );
};

export default CollegeFinder;
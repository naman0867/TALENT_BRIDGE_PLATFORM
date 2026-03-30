import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import JobCard from '../components/JobCard';
import './Jobs.css';

const JOB_TYPES = ['full-time', 'part-time', 'contract', 'freelance', 'internship', 'remote'];
const EXPERIENCE = ['entry', 'junior', 'mid', 'senior', 'lead', 'executive'];
const CATEGORIES = ['Software Engineering', 'Design', 'Marketing', 'Sales', 'Data Science', 'DevOps', 'Product', 'Finance'];

export default function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    location: searchParams.get('location') || '',
    type: searchParams.get('type') || '',
    category: searchParams.get('category') || '',
    experience: searchParams.get('experience') || '',
    isRemote: searchParams.get('isRemote') || '',
  });

  const fetchJobs = async (p = 1) => {
    setLoading(true);
    try {
      const params = { ...filters, page: p, limit: 12 };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await api.get('/jobs', { params });
      setJobs(data.jobs || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
      setPage(p);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchJobs(1); }, []);

  const handleSearch = (e) => { e.preventDefault(); fetchJobs(1); };

  const handleFilter = (key, value) => {
    setFilters(f => ({ ...f, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ keyword: '', location: '', type: '', category: '', experience: '', isRemote: '' });
    setTimeout(() => fetchJobs(1), 0);
  };

  return (
    <div className="jobs-page page">
      <div className="container">
        <div className="jobs-header">
          <div>
            <h1>Find Jobs</h1>
            <p className="text-muted">{total} positions available</p>
          </div>
        </div>

        {/* Search bar */}
        <form className="jobs-search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="🔍  Job title, skills, or keyword..."
            value={filters.keyword}
            onChange={e => handleFilter('keyword', e.target.value)}
          />
          <input
            type="text"
            placeholder="📍  Location"
            value={filters.location}
            onChange={e => handleFilter('location', e.target.value)}
          />
          <button type="submit" className="btn btn-primary">Search</button>
          <button type="button" className="btn btn-outline" onClick={clearFilters}>Clear</button>
        </form>

        <div className="jobs-layout">
          {/* Sidebar Filters */}
          <aside className="jobs-sidebar">
            <div className="filter-section">
              <h4>Job Type</h4>
              {JOB_TYPES.map(t => (
                <label key={t} className="filter-option">
                  <input
                    type="radio"
                    name="type"
                    checked={filters.type === t}
                    onChange={() => handleFilter('type', filters.type === t ? '' : t)}
                  />
                  <span style={{textTransform:'capitalize'}}>{t}</span>
                </label>
              ))}
            </div>

            <div className="filter-section">
              <h4>Category</h4>
              {CATEGORIES.map(c => (
                <label key={c} className="filter-option">
                  <input
                    type="radio"
                    name="category"
                    checked={filters.category === c}
                    onChange={() => handleFilter('category', filters.category === c ? '' : c)}
                  />
                  <span>{c}</span>
                </label>
              ))}
            </div>

            <div className="filter-section">
              <h4>Experience Level</h4>
              {EXPERIENCE.map(e => (
                <label key={e} className="filter-option">
                  <input
                    type="radio"
                    name="experience"
                    checked={filters.experience === e}
                    onChange={() => handleFilter('experience', filters.experience === e ? '' : e)}
                  />
                  <span style={{textTransform:'capitalize'}}>{e}</span>
                </label>
              ))}
            </div>

            <div className="filter-section">
              <label className="filter-option">
                <input
                  type="checkbox"
                  checked={filters.isRemote === 'true'}
                  onChange={e => handleFilter('isRemote', e.target.checked ? 'true' : '')}
                />
                <span>Remote Only</span>
              </label>
            </div>

            <button className="btn btn-primary" onClick={() => fetchJobs(1)} style={{width:'100%'}}>
              Apply Filters
            </button>
          </aside>

          {/* Results */}
          <main className="jobs-results">
            {loading ? (
              <div className="loading"><div className="spinner" /></div>
            ) : jobs.length === 0 ? (
              <div className="empty-state card" style={{padding:'60px',textAlign:'center'}}>
                <div style={{fontSize:'3rem',marginBottom:'16px'}}>🔍</div>
                <h3>No jobs found</h3>
                <p style={{color:'var(--text-muted)'}}>Try adjusting your search filters</p>
              </div>
            ) : (
              <>
                <div className="jobs-grid">
                  {jobs.map(j => <JobCard key={j.id} job={j} />)}
                </div>

                {pages > 1 && (
                  <div className="pagination">
                    <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => fetchJobs(page - 1)}>← Prev</button>
                    <span>Page {page} of {pages}</span>
                    <button className="btn btn-outline btn-sm" disabled={page >= pages} onClick={() => fetchJobs(page + 1)}>Next →</button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

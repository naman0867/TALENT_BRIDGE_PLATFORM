import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import JobCard from '../components/JobCard';
import './Home.css';

const CATEGORIES = ['Software Engineering', 'Design', 'Marketing', 'Sales', 'Data Science', 'DevOps', 'Product', 'Finance'];

export default function Home() {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [stats, setStats] = useState({ jobs: 0, companies: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/jobs?limit=6').then(({ data }) => {
      setFeaturedJobs(data.jobs || []);
      setStats(s => ({ ...s, jobs: data.total || 0 }));
    });
    api.get('/companies').then(({ data }) => {
      setStats(s => ({ ...s, companies: data.companies?.length || 0 }));
    });
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword) params.set('keyword', keyword);
    if (location) params.set('location', location);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="home page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="container hero-content">
          <div className="hero-badge">
            <span>✦</span> {stats.jobs}+ Active Opportunities
          </div>
          <h1 className="hero-title">
            Find Your Next<br />
            <span className="gradient-text">Dream Career</span>
          </h1>
          <p className="hero-subtitle">
            Connect with top companies and land the role you've been working towards.
            Built with Node.js, MySQL & React.
          </p>

          <form className="search-bar" onSubmit={handleSearch}>
            <div className="search-field">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Job title, skills, or company..."
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
              />
            </div>
            <div className="search-divider" />
            <div className="search-field">
              <span className="search-icon">📍</span>
              <input
                type="text"
                placeholder="City, state, or remote"
                value={location}
                onChange={e => setLocation(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg">Search Jobs</button>
          </form>

          <div className="hero-stats">
            <div className="hero-stat"><strong>{stats.jobs}+</strong><span>Active Jobs</span></div>
            <div className="stat-divider" />
            <div className="hero-stat"><strong>{stats.companies}+</strong><span>Companies</span></div>
            <div className="stat-divider" />
            <div className="hero-stat"><strong>100%</strong><span>Free to Use</span></div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section">
        <div className="container">
          <h2 className="section-title">Browse by Category</h2>
          <div className="categories-grid">
            {CATEGORIES.map((cat) => (
              <Link key={cat} to={`/jobs?category=${cat}`} className="category-card card">
                <span className="category-name">{cat}</span>
                <span className="category-arrow">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Latest Opportunities</h2>
            <Link to="/jobs" className="btn btn-outline">View All Jobs</Link>
          </div>
          {featuredJobs.length > 0
            ? <div className="jobs-grid">{featuredJobs.map(j => <JobCard key={j.id} job={j} />)}</div>
            : <div className="empty-state">No jobs posted yet. Be the first to <Link to="/register">post one!</Link></div>
          }
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div>
              <h2>Ready to hire great talent?</h2>
              <p>Post jobs and reach thousands of qualified candidates.</p>
            </div>
            <div className="cta-buttons">
              <Link to="/register" className="btn btn-primary btn-lg">Post a Job</Link>
              <Link to="/jobs" className="btn btn-outline btn-lg" style={{color:'white',borderColor:'rgba(255,255,255,0.4)'}}>Browse Talent</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

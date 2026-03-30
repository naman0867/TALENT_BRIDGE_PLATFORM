import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import './PostJob.css';

const CATEGORIES = ['Software Engineering', 'Design', 'Marketing', 'Sales', 'Data Science', 'DevOps', 'Product', 'Finance', 'Other'];
const JOB_TYPES = ['full-time', 'part-time', 'contract', 'freelance', 'internship', 'remote'];
const EXPERIENCE = ['entry', 'junior', 'mid', 'senior', 'lead', 'executive'];

export default function PostJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', description: '', requirements: '', responsibilities: '',
    type: 'full-time', category: '', location: '', isRemote: false,
    salaryMin: '', salaryMax: '', experience: 'mid', skills: '', deadline: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...form,
        skills: form.skills ? form.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
        salaryMin: form.salaryMin ? parseInt(form.salaryMin) : null,
        salaryMax: form.salaryMax ? parseInt(form.salaryMax) : null,
      };
      const { data } = await api.post('/jobs', payload);
      navigate(`/jobs/${data.job.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post job');
    }
    setLoading(false);
  };

  return (
    <div className="post-job-page page">
      <div className="container">
        <div className="post-job-header">
          <h1>Post a Job</h1>
          <p className="text-muted">Fill in the details to attract the right candidates</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="post-job-form">
          {/* Basic Info */}
          <div className="form-section card">
            <h2>Basic Information</h2>
            <div className="form-group">
              <label>Job Title *</label>
              <input type="text" placeholder="e.g. Senior React Developer"
                value={form.title} onChange={e => set('title', e.target.value)} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Category *</label>
                <select value={form.category} onChange={e => set('category', e.target.value)} required>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Job Type *</label>
                <select value={form.type} onChange={e => set('type', e.target.value)} required>
                  {JOB_TYPES.map(t => <option key={t} value={t} style={{textTransform:'capitalize'}}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Location *</label>
                <input type="text" placeholder="e.g. New York, NY"
                  value={form.location} onChange={e => set('location', e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Experience Level</label>
                <select value={form.experience} onChange={e => set('experience', e.target.value)}>
                  {EXPERIENCE.map(ex => <option key={ex} value={ex} style={{textTransform:'capitalize'}}>{ex}</option>)}
                </select>
              </div>
            </div>
            <label className="checkbox-label">
              <input type="checkbox" checked={form.isRemote} onChange={e => set('isRemote', e.target.checked)} />
              This is a remote position
            </label>
          </div>

          {/* Description */}
          <div className="form-section card">
            <h2>Job Details</h2>
            <div className="form-group">
              <label>Job Description *</label>
              <textarea rows={6} placeholder="Describe the role, team, and what you're looking for..."
                value={form.description} onChange={e => set('description', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Responsibilities</label>
              <textarea rows={4} placeholder="Key day-to-day responsibilities..."
                value={form.responsibilities} onChange={e => set('responsibilities', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Requirements</label>
              <textarea rows={4} placeholder="Required qualifications, experience, education..."
                value={form.requirements} onChange={e => set('requirements', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Required Skills (comma-separated)</label>
              <input type="text" placeholder="e.g. React, Node.js, MySQL, Git"
                value={form.skills} onChange={e => set('skills', e.target.value)} />
            </div>
          </div>

          {/* Compensation */}
          <div className="form-section card">
            <h2>Compensation & Deadline</h2>
            <div className="form-row">
              <div className="form-group">
                <label>Minimum Salary (USD/year)</label>
                <input type="number" placeholder="e.g. 60000"
                  value={form.salaryMin} onChange={e => set('salaryMin', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Maximum Salary (USD/year)</label>
                <input type="number" placeholder="e.g. 90000"
                  value={form.salaryMax} onChange={e => set('salaryMax', e.target.value)} />
              </div>
            </div>
            <div className="form-group" style={{maxWidth:'300px'}}>
              <label>Application Deadline</label>
              <input type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Posting...' : 'Post Job →'}
          </button>
        </form>
      </div>
    </div>
  );
}

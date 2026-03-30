import { useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, company, updateUser, updateCompany } = useAuth();
  const [tab, setTab] = useState('profile');
  const [profile, setProfile] = useState({
    name: user.name || '', phone: user.phone || '', location: user.location || '',
    bio: user.bio || '', skills: (user.skills || []).join(', '),
  });
  const [comp, setComp] = useState({
    name: company?.name || '', industry: company?.industry || '', location: company?.location || '',
    website: company?.website || '', size: company?.size || '', description: company?.description || '',
  });
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.put('/auth/profile', {
        ...profile,
        skills: profile.skills.split(',').map(s => s.trim()).filter(Boolean),
      });
      updateUser(data.user);
      setMsg('Profile updated!');
    } catch (err) { setMsg(err.response?.data?.message || 'Error'); }
    setLoading(false);
  };

  const saveCompany = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let data;
      if (company) {
        ({ data } = await api.put(`/companies/${company.id}`, comp));
      } else {
        ({ data } = await api.post('/companies', comp));
      }
      updateCompany(data.company);
      setMsg('Company saved!');
    } catch (err) { setMsg(err.response?.data?.message || 'Error'); }
    setLoading(false);
  };

  return (
    <div className="page" style={{paddingBottom:'80px'}}>
      <div className="container" style={{maxWidth:'700px'}}>
        <div style={{padding:'40px 0 24px'}}>
          <h1>Account Settings</h1>
        </div>

        <div style={{display:'flex',gap:'8px',marginBottom:'24px'}}>
          <button className={`btn ${tab === 'profile' ? 'btn-primary' : 'btn-outline'}`} onClick={() => { setTab('profile'); setMsg(''); }}>Profile</button>
          {user.role === 'employer' && (
            <button className={`btn ${tab === 'company' ? 'btn-primary' : 'btn-outline'}`} onClick={() => { setTab('company'); setMsg(''); }}>Company</button>
          )}
        </div>

        {msg && <div className="alert alert-success">{msg}</div>}

        {tab === 'profile' && (
          <form onSubmit={saveProfile} className="card" style={{padding:'28px',display:'flex',flexDirection:'column',gap:'16px'}}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" value={profile.name} onChange={e => setProfile(p => ({...p, name: e.target.value}))} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Phone</label>
                <input type="tel" value={profile.phone} onChange={e => setProfile(p => ({...p, phone: e.target.value}))} />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input type="text" value={profile.location} onChange={e => setProfile(p => ({...p, location: e.target.value}))} />
              </div>
            </div>
            <div className="form-group">
              <label>Bio</label>
              <textarea rows={4} value={profile.bio} onChange={e => setProfile(p => ({...p, bio: e.target.value}))} />
            </div>
            {user.role === 'jobseeker' && (
              <div className="form-group">
                <label>Skills (comma-separated)</label>
                <input type="text" value={profile.skills} onChange={e => setProfile(p => ({...p, skills: e.target.value}))} placeholder="React, Node.js, SQL..." />
              </div>
            )}
            <div style={{display:'flex',alignItems:'center',gap:'12px',padding:'12px',background:'var(--bg)',borderRadius:'8px'}}>
              <div style={{width:'40px',height:'40px',background:'var(--accent)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontWeight:700,fontSize:'1.1rem'}}>
                {user.name[0]}
              </div>
              <div>
                <div style={{fontWeight:600}}>{user.name}</div>
                <div style={{fontSize:'0.82rem',color:'var(--text-muted)',textTransform:'capitalize'}}>{user.role} · {user.email}</div>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Profile'}</button>
          </form>
        )}

        {tab === 'company' && user.role === 'employer' && (
          <form onSubmit={saveCompany} className="card" style={{padding:'28px',display:'flex',flexDirection:'column',gap:'16px'}}>
            <div className="form-group">
              <label>Company Name *</label>
              <input type="text" value={comp.name} onChange={e => setComp(c => ({...c, name: e.target.value}))} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Industry</label>
                <input type="text" value={comp.industry} onChange={e => setComp(c => ({...c, industry: e.target.value}))} />
              </div>
              <div className="form-group">
                <label>Company Size</label>
                <select value={comp.size} onChange={e => setComp(c => ({...c, size: e.target.value}))}>
                  <option value="">Select size</option>
                  {['1-10','11-50','51-200','201-500','500+'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Location</label>
                <input type="text" value={comp.location} onChange={e => setComp(c => ({...c, location: e.target.value}))} />
              </div>
              <div className="form-group">
                <label>Website</label>
                <input type="url" value={comp.website} onChange={e => setComp(c => ({...c, website: e.target.value}))} placeholder="https://" />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea rows={5} value={comp.description} onChange={e => setComp(c => ({...c, description: e.target.value}))} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Company'}</button>
          </form>
        )}
      </div>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Edit3, Film, LockKeyhole, LogOut, ShieldCheck, Trash2, UploadCloud } from 'lucide-react';
import LoadingScreen from '../components/LoadingScreen.jsx';
import EditVideoModal from '../components/EditVideoModal.jsx';
import useLoading from '../hooks/useLoading.js';

const API = import.meta.env.VITE_API_URL || '';

export default function AdminPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem('stillroom_token') || '');
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryMode, setCategoryMode] = useState('saved');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [categoryNotice, setCategoryNotice] = useState('');
  const [editingVideo, setEditingVideo] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState('');
  const { loading, runWithLoader } = useLoading();

  const load = useCallback(() => runWithLoader(async () => {
    try {
      const [videosResponse, categoriesResponse] = await Promise.all([
        fetch(`${API}/api/videos`),
        fetch(`${API}/api/categories`),
      ]);
      if (!videosResponse.ok || !categoriesResponse.ok) throw new Error('Could not load the library.');
      const [videoRows, categoryRows] = await Promise.all([videosResponse.json(), categoriesResponse.json()]);
      setVideos(videoRows);
      setCategories(categoryRows);
      setSelectedCategory(current => categoryRows.some(category => category.name === current) ? current : categoryRows[0]?.name || '');
      if (categoryRows.length === 0) setCategoryMode('new');
      setError('');
    } catch {
      setError('Could not load the library. Check the API connection.');
    }
  }), [runWithLoader]);

  useEffect(() => {
    if (token) {
      sessionStorage.setItem('stillroom_token', token);
      void load();
    }
  }, [token, load]);

  async function login(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError('');
    setBusy(true);
    await runWithLoader(async () => {
      try {
        const response = await fetch(`${API}/api/admin/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.get('email'), password: formData.get('password') }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setToken(data.token);
      } catch (err) {
        setError(err.message || 'Could not sign in.');
      } finally {
        setBusy(false);
      }
    });
  }

  async function addVideo(event) {
    event.preventDefault();
    if (categoryMode !== 'saved' || !selectedCategory) {
      setError('Save a new category or choose a saved category before uploading.');
      return;
    }
    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    setError('');
    setSuccess(false);
    setBusy(true);
    await runWithLoader(async () => {
      try {
        const response = await fetch(`${API}/api/videos`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        formElement.reset();
        setPreview('');
        await load();
        setSuccess(true);
      } catch (err) {
        setError(err.message || 'Upload failed.');
      } finally {
        setBusy(false);
      }
    });
  }

  async function saveCategory() {
    const name = newCategory.trim();
    if (!name) {
      setError('Enter a category name first.');
      return;
    }
    setError('');
    setCategoryNotice('');
    await runWithLoader(async () => {
      try {
        const response = await fetch(`${API}/api/categories`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ name }),
        });
        const category = await response.json();
        if (!response.ok) throw new Error(category.error);
        setCategories(current => current.some(item => item.id === category.id) ? current : [...current, category].sort((a, b) => a.name.localeCompare(b.name)));
        setSelectedCategory(category.name);
        setCategoryMode('saved');
        setNewCategory('');
        setCategoryNotice(`“${category.name}” is saved and selected.`);
      } catch (err) {
        setError(err.message || 'Could not save the category.');
      }
    });
  }

  async function remove(id) {
    if (!confirm('Remove this film from the library?')) return;
    setError('');
    await runWithLoader(async () => {
      try {
        const response = await fetch(`${API}/api/videos/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error('Could not remove this film.');
        await load();
      } catch (err) {
        setError(err.message || 'Could not remove this film.');
      }
    });
  }

  function edit(video) {
    setEditingVideo(video);
    setError('');
  }

  async function saveVideoEdit(formData) {
    setError('');
    setBusy(true);
    await runWithLoader(async () => {
      try {
        const response = await fetch(`${API}/api/videos/${editingVideo.id}`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setEditingVideo(null);
        await load();
      } catch (err) {
        setError(err.message || 'Could not update this film.');
      } finally {
        setBusy(false);
      }
    });
  }

  function signOut() {
    setToken('');
    sessionStorage.removeItem('stillroom_token');
  }

  return <div className="admin-page">
    {loading && <LoadingScreen message={busy ? 'Saving your changes…' : token ? 'Updating the collection…' : 'Signing you in…'} />}
    <header className="admin-top">
      <Link to="/" className="brand"><span className="brand-mark">S</span><span>stillroom<span className="brand-period">.</span></span></Link>
      <Link className="back-library" to="/"><ArrowLeft size={15}/> Back to library</Link>
    </header>
    {!token ? <main className="login-wrap"><div className="login-card">
      <div className="login-icon"><LockKeyhole size={22}/></div>
      <span className="eyebrow">A QUIET CORNER FOR THE EDITORS</span>
      <h1>Welcome <em>back.</em></h1><p>Sign in to tend to the collection.</p>
      <form onSubmit={login}>
        <label>Email address<input name="email" type="email" required placeholder="you@stillroom.film" autoComplete="username"/></label>
        <label>Password<input name="password" type="password" required placeholder="Enter your password" autoComplete="current-password"/></label>
        {error && <div className="error-note">{error}</div>}
        <button className="button-dark" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={16}/></button>
      </form>
      <span className="login-security"><ShieldCheck size={14}/> PRIVATE EDITOR ACCESS</span>
    </div></main> : <main className="dashboard">
      <div className="dash-heading">
        <div><span className="eyebrow">STILLROOM / ADMINISTRATION</span><h1>The <em>backroom.</em></h1><p>A little care goes a long way. Manage the films in your collection.</p></div>
        <button className="sign-out" onClick={signOut}><LogOut size={15}/> Sign out</button>
      </div>
      {error && <div className="error-note">{error}</div>}
      <div className="dash-grid">
        <form className="upload-card" onSubmit={addVideo}>
          <div className="card-heading"><div><span className="eyebrow">01 / ADD TO THE SHELF</span><h2>New film</h2></div><Film size={20}/></div>
          <label>Film title<input name="title" required placeholder="Give it a name"/></label>
          <label>Video URL<input name="video_url" type="url" required placeholder="YouTube, Vimeo, or direct link"/></label>
          <fieldset className="category-picker">
            <legend>Category</legend>
            <div className="category-tabs" role="tablist" aria-label="Category options">
              <button type="button" role="tab" aria-selected={categoryMode === 'saved'} className={categoryMode === 'saved' ? 'active' : ''} onClick={() => { setCategoryMode('saved'); setCategoryNotice(''); }}>Use saved</button>
              <button type="button" role="tab" aria-selected={categoryMode === 'new'} className={categoryMode === 'new' ? 'active' : ''} onClick={() => { setCategoryMode('new'); setCategoryNotice(''); }}>New category</button>
            </div>
            {categoryMode === 'saved' ? <select name="category" value={selectedCategory} onChange={event => setSelectedCategory(event.target.value)} required>
              <option value="">{categories.length ? 'Choose a saved category' : 'No saved categories yet'}</option>
              {categories.map(category => <option key={category.id} value={category.name}>{category.name}</option>)}
            </select> : <div className="new-category-row">
              <input value={newCategory} onChange={event => setNewCategory(event.target.value)} maxLength={100} placeholder="Enter a new category" aria-label="New category name"/>
              <button type="button" className="save-category-button" onClick={saveCategory} disabled={!newCategory.trim()}>Save category</button>
            </div>}
            {categoryNotice && <span className="category-notice">{categoryNotice}</span>}
          </fieldset>
          <label className="upload-zone">{preview ? <img src={preview} alt="Thumbnail preview"/> : <><UploadCloud size={22}/><strong>Choose a thumbnail</strong><span>JPG or PNG · up to 8 MB</span></>}<input name="thumbnail" type="file" accept="image/*" required onChange={event => setPreview(event.target.files?.[0] ? URL.createObjectURL(event.target.files[0]) : '')}/></label>
          <button className="button-dark" disabled={busy}>{busy ? 'Adding film…' : 'Add to collection'} <ArrowRight size={16}/></button>
        </form>
        <div className="manage-card">
          <div className="card-heading"><div><span className="eyebrow">02 / CURRENT COLLECTION</span><h2>On the shelf <span className="shelf-count">{videos.length}</span></h2></div><span className="synced"><span className="live-dot"/> LIVE</span></div>
          {videos.length ? <div className="manage-list">{videos.map(video => <div className="manage-row" key={video.id}>
            <img src={video.thumbnail_url} alt=""/><div><strong>{video.title}</strong><span>{video.category}</span></div>
            <button onClick={() => edit(video)} aria-label={`Edit ${video.title}`}><Edit3 size={15}/></button>
            <button onClick={() => remove(video.id)} aria-label={`Delete ${video.title}`}><Trash2 size={16}/></button>
          </div>)}</div> : <div className="manage-empty"><Check size={22}/><span>Your shelf is waiting for its first film.</span></div>}
        </div>
      </div>
    </main>}
    {success && <div className="success-overlay" role="dialog" aria-modal="true" aria-labelledby="upload-success-title"><div className="success-dialog">
      <div className="success-icon"><Check size={25}/></div><span className="eyebrow">ADDED TO THE LIBRARY</span>
      <h2 id="upload-success-title">Your film is on the shelf.</h2><p>The video was uploaded successfully and is now part of the collection.</p>
      <button className="button-dark" onClick={() => setSuccess(false)}>Continue <ArrowRight size={16}/></button>
    </div></div>}
    {editingVideo && <EditVideoModal video={editingVideo} categories={categories} error={error} onClose={() => { setEditingVideo(null); setError(''); }} onSave={saveVideoEdit}/>}
  </div>;
}

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, Menu, Search } from 'lucide-react';
import Player from '../components/Player.jsx';
import VideoCard from '../components/VideoCard.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';
import useLoading from '../hooks/useLoading.js';
import { initialVideos } from '../data.js';

const API = import.meta.env.VITE_API_URL || '';

export default function Library() {
  const [videos, setVideos] = useState(initialVideos);
  const [categories, setCategories] = useState([...new Set(initialVideos.map(video => video.category).filter(Boolean))]);
  const [category, setCategory] = useState('All films');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const { loading, runWithLoader } = useLoading();
  useEffect(() => {
    runWithLoader(async () => {
      try {
        const [videosResponse, categoriesResponse] = await Promise.all([
          fetch(`${API}/api/videos`),
          fetch(`${API}/api/categories`),
        ]);
        const videoRows = videosResponse.ok ? await videosResponse.json() : [];
        const categoryRows = categoriesResponse.ok ? await categoriesResponse.json() : [];
        if (Array.isArray(videoRows) && videoRows.length) setVideos(videoRows);
        if (Array.isArray(categoryRows) && categoryRows.length) setCategories(categoryRows.map(item => item.name));
        else if (Array.isArray(videoRows) && videoRows.length) setCategories([...new Set(videoRows.map(video => video.category).filter(Boolean))]);
      } catch { /* Keep the preview collection available if the API is offline. */ }
    });
  }, [runWithLoader]);
  const categoryFilters = ['All films', ...categories];
  const filtered = useMemo(() => videos.filter(v => (category === 'All films' || v.category === category) && `${v.title} ${v.category}`.toLowerCase().includes(search.toLowerCase())), [videos, category, search]);
  return <div className="site">{loading && <LoadingScreen message="Loading the library…"/>}<header className="topbar"><Link to="/" className="brand"><span className="brand-mark">S</span><span>stillroom<span className="brand-period">.</span></span></Link><nav><a href="#library">The library</a><a href="#about">About us</a></nav><a className="admin-link" href="/admin">For the curious <ArrowUpRight size={14}/></a><button className="mobile-menu" aria-label="Menu"><Menu/></button></header>
    <main><section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="live-dot"/> INDEPENDENT MOVING IMAGE LIBRARY</div><h1>A little space<br/>to <em>look closer.</em></h1><p>A considered collection of films, ideas, and small moments worth keeping.</p><a className="hero-cta" href="#library">Explore the collection <ArrowDown size={15}/></a></div><div className="hero-art"><div className="hero-image"/><div className="image-stamp">VOL. 01 <span>·</span> 2024</div><div className="hero-note"><span>01 / 06</span><span>STORIES IN MOTION</span></div></div><div className="hero-index">A LIBRARY FOR<br/>THE IN-BETWEEN</div></section>
      <section className="library-section" id="library"><div className="section-heading"><div><div className="eyebrow">A COLLECTION, IN NO PARTICULAR ORDER</div><h2>Find your <em>frame.</em></h2></div><span className="count-label">{String(filtered.length).padStart(2, '0')} FILMS & COUNTING</span></div>
        <div className="filter-row"><div className="pills">{categoryFilters.map(c => <button key={c} className={`pill ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</button>)}</div><label className="search-box"><Search size={16}/><input placeholder="Search the library" value={search} onChange={e => setSearch(e.target.value)}/><span>⌘ K</span></label></div>
        <div className="film-grid">{filtered.map((video, index) => <VideoCard key={video.id} video={video} index={index} onSelect={setSelected} />)}</div>
        {filtered.length === 0 && <div className="empty-state">Nothing in this frame yet. Try a different search.</div>}
        <div className="collection-end"><span>YOU’VE REACHED THE END, FOR NOW</span><span>✳</span><span>MORE STORIES SOON</span></div>
      </section><section className="about-section" id="about"><span className="eyebrow">A NOTE FROM THE EDITORS</span><div className="about-inner"><h2>Made for the moments<br/>between <em>everything.</em></h2><div><p>Stillroom is an independent library for thoughtful moving images. A place to pause, wander, and find something you didn’t know you were looking for.</p><a href="mailto:hello@stillroom.film">A little more about us <ArrowRight size={16}/></a></div></div><span className="about-aside">EST. WITH CARE · 2024</span></section></main>
    <footer><Link to="/" className="brand"><span className="brand-mark">S</span><span>stillroom<span className="brand-period">.</span></span></Link><span>AN OPEN TAB FOR THE THINGS THAT STAY WITH YOU.</span><span>© STILLROOM 2024</span></footer>
    {selected && <Player video={selected} onClose={() => setSelected(null)}/>}
  </div>;
}


import { ArrowUpRight, CirclePlay } from 'lucide-react';

export default function VideoCard({ video, index, onSelect }) {
  const year = video.year || new Date(video.created_at || Date.now()).getFullYear();

  return (
    <button className="film-card" type="button" onClick={() => onSelect(video)} aria-label={`Play ${video.title}`}>
      <div className="film-image-wrap">
        <img src={video.thumbnail_url} alt={`${video.title} thumbnail`} loading={index > 2 ? 'lazy' : 'eager'} />
        <span className="play-circle"><CirclePlay size={21} /></span>
        <span className="duration">{video.duration || 'PLAY FILM'}</span>
      </div>
      <div className="film-card-content">
        <div className="film-meta">
          <span className="film-category">{video.category}</span>
          <span className="film-year">{year}</span>
        </div>
        <h3>{video.title}</h3>
        <span className="card-arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
      </div>
    </button>
  );
}

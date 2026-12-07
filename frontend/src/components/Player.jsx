import { ArrowUpRight, CirclePlay, X } from 'lucide-react';

export default function Player({ video, onClose }) {
  const link = video.video_url || '';
  let embed = '';
  const yt = link.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/);
  const vimeo = link.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (yt) embed = `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1`;
  else if (vimeo) embed = `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1`;
  const direct = /\.(mp4|webm)(\?.*)?$/i.test(link);
  return <div className="overlay" onMouseDown={onClose}><div className="player-shell" onMouseDown={e => e.stopPropagation()}><button className="close-button" onClick={onClose} aria-label="Close"><X /></button><div className="player-frame">{embed ? <iframe src={embed} title={video.title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen /> : direct ? <video src={link} controls autoPlay /> : <div className="external-watch"><CirclePlay size={50}/><a href={link} target="_blank" rel="noreferrer">Watch video <ArrowUpRight size={16}/></a><span>Opens in a new tab</span></div>}</div><div className="player-caption"><span className="eyebrow">{video.category} · {video.year || new Date(video.created_at || Date.now()).getFullYear()}</span><h2>{video.title}</h2></div></div></div>;
}


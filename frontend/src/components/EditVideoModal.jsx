import { useState } from 'react';
import { ArrowRight, UploadCloud, X } from 'lucide-react';

export default function EditVideoModal({ video, categories, error, onClose, onSave }) {
  const [title, setTitle] = useState(video.title);
  const [videoUrl, setVideoUrl] = useState(video.video_url);
  const [category, setCategory] = useState(video.category);
  const [thumbnail, setThumbnail] = useState(null);
  const [preview, setPreview] = useState(video.thumbnail_url);

  function chooseThumbnail(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setThumbnail(file);
    setPreview(URL.createObjectURL(file));
  }

  async function submit(event) {
    event.preventDefault();
    const formData = new FormData();
    formData.append('title', title);
    formData.append('video_url', videoUrl);
    formData.append('category', category);
    if (thumbnail) formData.append('thumbnail', thumbnail);
    await onSave(formData);
  }

  return <div className="edit-overlay" onMouseDown={onClose}>
    <section className="edit-dialog" role="dialog" aria-modal="true" aria-labelledby="edit-video-title" onMouseDown={event => event.stopPropagation()}>
      <button className="edit-close" type="button" aria-label="Close editor" onClick={onClose}><X size={18}/></button>
      <span className="eyebrow">UPDATE THE COLLECTION</span>
      <h2 id="edit-video-title">Edit film</h2>
      <form className="edit-form" onSubmit={submit}>
        <label>Film title<input value={title} onChange={event => setTitle(event.target.value)} required maxLength={255}/></label>
        <label>Video URL<input type="url" value={videoUrl} onChange={event => setVideoUrl(event.target.value)} required/></label>
        <label>Category<select value={category} onChange={event => setCategory(event.target.value)} required>
          <option value="">Choose a saved category</option>
          {categories.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
        </select></label>
        <div className="edit-thumbnail">
          <span className="edit-field-title">Thumbnail</span>
          <div className="edit-thumbnail-preview"><img src={preview} alt="Video thumbnail preview"/></div>
          <label className="edit-file-picker"><UploadCloud size={16}/><span>{thumbnail ? 'Choose a different image' : 'Replace thumbnail (optional)'}</span><input type="file" accept="image/*" onChange={chooseThumbnail}/></label>
        </div>
        {error && <div className="error-note">{error}</div>}
        <div className="edit-actions"><button className="edit-cancel" type="button" onClick={onClose}>Cancel</button><button className="button-dark" type="submit">Save changes <ArrowRight size={16}/></button></div>
      </form>
    </section>
  </div>;
}

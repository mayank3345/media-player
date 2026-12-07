export default function LoadingScreen({ message = 'Please wait…' }) {
  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <div className="loading-card">
        <span className="loading-spinner" aria-hidden="true" />
        <span className="loading-message">{message}</span>
      </div>
    </div>
  );
}

import { Route, Routes } from 'react-router-dom';
import AdminPage from './pages/AdminPage.jsx';
import LibraryPage from './pages/LibraryPage.jsx';

export default function App() {
  return <Routes><Route path="/admin" element={<AdminPage />} /><Route path="*" element={<LibraryPage />} /></Routes>;
}

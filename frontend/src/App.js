import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { StudyProvider } from './context/StudyContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Upload from './pages/Upload';
import Summarize from './pages/Summarize';
import Analyze from './pages/Analyze';
import Generate from './pages/Generate';
import Accessibility from './pages/Accessibility';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <StudyProvider>
      <Router>
        <div className="App min-h-screen flex flex-col">
          {/* Toast Notifications */}
          <ToastContainer
            position="top-right"
            autoClose={4000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />

          {/* Navigation */}
          <Navbar />

          {/* Main Content */}
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/upload" element={<Upload />} />
              <Route path="/summarize" element={<Summarize />} />
              <Route path="/analyze" element={<Analyze />} />
              <Route path="/generate" element={<Generate />} />
              <Route path="/accessibility" element={<Accessibility />} />
              {/* Catch all route - redirect to home */}
              <Route path="*" element={<Home />} />
            </Routes>
          </main>

          {/* Footer */}
          <Footer />
        </div>
      </Router>
    </StudyProvider>
  );
}

export default App;
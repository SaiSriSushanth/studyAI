import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="text-center">
          <div className="text-sm text-gray-400">
            © {currentYear} StudyAI Platform. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
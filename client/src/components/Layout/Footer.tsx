import React from 'react';
import { APP_METADATA, MENTAL_HEALTH_RESOURCES } from '../../utils/constants';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* App Info */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <span className="text-2xl">🧠</span>
              <span className="font-bold text-xl text-primary-600 dark:text-primary-400">
                {APP_METADATA.name}
              </span>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
              {APP_METADATA.description}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500">
              Version {APP_METADATA.version}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a 
                  href="/mood" 
                  className="text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                >
                  Mood Tracking
                </a>
              </li>
              <li>
                <a 
                  href="/stories" 
                  className="text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                >
                  Stories
                </a>
              </li>
              <li>
                <a 
                  href="/chat" 
                  className="text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                >
                  AI Chat
                </a>
              </li>
              <li>
                <a 
                  href="/music" 
                  className="text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                >
                  Music
                </a>
              </li>
            </ul>
          </div>

          {/* Mental Health Resources */}
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Need Help?
            </h3>
            <div className="space-y-3 text-sm">
              <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-soft border border-red-200 dark:border-red-800">
                <p className="font-medium text-red-800 dark:text-red-200 mb-1">
                  Crisis Support
                </p>
                <p className="text-red-700 dark:text-red-300 text-xs mb-2">
                  If you're in crisis, please reach out immediately:
                </p>
                <ul className="space-y-1 text-xs text-red-700 dark:text-red-300">
                  <li>📞 Call: {MENTAL_HEALTH_RESOURCES.crisis.phone}</li>
                  <li>💬 Text: {MENTAL_HEALTH_RESOURCES.text.instructions}</li>
                  <li>🚨 Emergency: {MENTAL_HEALTH_RESOURCES.emergency.number}</li>
                </ul>
              </div>
              
              <div>
                <p className="font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Mental Health Resources
                </p>
                <ul className="space-y-1">
                  {MENTAL_HEALTH_RESOURCES.websites.slice(0, 2).map((resource, index) => (
                    <li key={index}>
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors text-xs"
                      >
                        {resource.name} ↗
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-xs text-gray-500 dark:text-gray-500 mb-4 md:mb-0">
              © 2024 {APP_METADATA.name}. This app is for educational purposes and is not a substitute for professional mental health care.
            </p>
            
            <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-500">
              <a 
                href="mailto:support@mentalwellness.app" 
                className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                Support
              </a>
              <span>•</span>
              <span>Privacy</span>
              <span>•</span>
              <span>Terms</span>
            </div>
          </div>
        </div>
      </div>

      {/* Important Disclaimer */}
      <div className="bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-3">
          <p className="text-xs text-center text-gray-600 dark:text-gray-400">
            <strong>Important:</strong> This mental wellness companion is designed to support your well-being journey but is not a replacement for professional mental health services. 
            If you're experiencing a mental health crisis, please contact a healthcare provider or emergency services immediately.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
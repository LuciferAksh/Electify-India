import '@testing-library/jest-dom';

// jsdom does not implement scrollIntoView — polyfill for ChatInterface
window.HTMLElement.prototype.scrollIntoView = () => { /* no-op in test environment */ };

// jsdom does not implement ResizeObserver — polyfill for framer-motion
window.ResizeObserver = class ResizeObserver {
  observe() { /* no-op */ }
  unobserve() { /* no-op */ }
  disconnect() { /* no-op */ }
};

/**
 * MenuButton.tsx
 * Fixed right-edge button that opens the menu overlay (TypeScript).
 */

import './MenuOverlay.css';

export interface MenuButtonProps {
  isOpen: boolean;
  onToggle: () => void;
}

export default function MenuButton({ isOpen, onToggle }: MenuButtonProps) {
  return (
    <button
      className={`menu-btn${isOpen ? ' menu-btn--open menu-btn--dark' : ''}`}
      onClick={onToggle}
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
      id="menu-toggle-btn"
    >
      <span className="menu-btn__label">{isOpen ? 'Close' : 'Menu'}</span>
    </button>
  );
}

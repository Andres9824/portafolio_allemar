import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ir } from '../lib/router';

const navLinks = [
  { name: 'Territorio', href: '/#territorio' },
  { name: 'Herramientas', href: '/#herramientas' },
  { name: 'Trayectoria', href: '/#experiencia' },
  { name: 'Investigación', href: '/#proyectos' },
  { name: 'Contacto', href: '/#contacto' },
];

const Header: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`header ${isScrolled || isMenuOpen ? 'is-scrolled' : ''}`}>
      <div className="wrap header__inner">
        <a href="/" className="header__brand" onClick={(e) => { setIsMenuOpen(false); ir('/#inicio', e); }}>
          A. Lema<span>.</span>
        </a>

        <button
          className="header__toggle"
          aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={isMenuOpen}
          aria-controls="nav"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav id="nav" className={`header__nav ${isMenuOpen ? 'is-open' : ''}`}>
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={(e) => { setIsMenuOpen(false); ir(link.href, e); }}>
              {link.name}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default Header;


import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="py-20 border-t border-gold/10 bg-bone-dark/20 dark:bg-onyx/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-12 flex flex-col md:flex-row justify-between items-center gap-10">
        <div className="text-center md:text-left">
          <h4 className="text-[12px] font-black uppercase tracking-[0.8em] text-gold mb-2">EchoLens</h4>
          <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-onyx/40 dark:text-cream-secondary/40">
            Your lens to clarity • Refined Intelligence
          </p>
        </div>
        <div className="text-[10px] font-black uppercase tracking-[0.5em] text-onyx/30 dark:text-cream-secondary/30 text-center">
          © 2026 EchoLens • EchoPixel Labs • All Rights Reserved
        </div>
        <div className="flex gap-8">
          {['Privacy', 'Legal', 'Contact'].map(link => (
            <a key={link} href="#" className="text-[10px] font-black uppercase tracking-[0.4em] text-onyx/50 dark:text-cream-secondary/50 hover:text-gold transition-colors">
              {link}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;

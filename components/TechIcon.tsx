import React from 'react';

interface TechIconProps {
  name: string;
  color: string;
  logoUrl: string;
  selected: boolean;
  onClick: () => void;
}

export const TechIcon: React.FC<TechIconProps> = ({ name, color, logoUrl, selected, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`
        relative flex items-center justify-center w-20 h-20 rounded-2xl cursor-pointer transition-all duration-300 border border-gray-800
        ${selected ? 'ring-2 ring-primary scale-105 bg-[#252525]' : 'hover:scale-105 bg-[#1E1E1E] opacity-70 hover:opacity-100'}
      `}
      style={{
        boxShadow: selected ? `0 0 15px ${color}30` : 'none',
        borderColor: selected ? color : '#2C2C2C'
      }}
    >
      <img 
        src={logoUrl} 
        alt={name}
        className="w-10 h-10 object-contain drop-shadow-md"
        loading="lazy"
      />
      
      {/* Label only appears when selected for clarity */}
      {selected && (
        <div className="absolute -bottom-6 text-[10px] text-primary font-mono tracking-wider font-bold">
          {name}
        </div>
      )}
    </div>
  );
};
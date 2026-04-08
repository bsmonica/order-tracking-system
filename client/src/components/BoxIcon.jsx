export default function BoxIcon({ size = '1em', style = {} }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ verticalAlign: 'middle', ...style }} xmlns="http://www.w3.org/2000/svg">
      {/* Top Flap */}
      <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="#D4A373"/>
      {/* Left Wall */}
      <path d="M2 7V17L12 22V12L2 7Z" fill="#B5835A"/>
      {/* Right Wall */}
      <path d="M22 7V17L12 22V12L22 7Z" fill="#8C5C38"/>
      {/* Tape Line */}
      <path d="M12 12L17 9.5" stroke="#663A1D" strokeWidth="1" strokeLinecap="round"/>
    </svg>
  );
}

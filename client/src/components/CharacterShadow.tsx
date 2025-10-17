interface CharacterShadowProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function CharacterShadow({ size = 'md', className = '' }: CharacterShadowProps) {
  const sizeClasses = {
    sm: 'w-16 h-4',
    md: 'w-24 h-5',
    lg: 'w-32 h-6',
  };

  return (
    <div 
      className={`${sizeClasses[size]} bg-black/25 rounded-full blur-md ${className}`}
      data-testid="character-shadow"
      aria-hidden="true"
    />
  );
}

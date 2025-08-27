import React from "react";

export function Avatar({ children, className }) {
  return <div className={`inline-flex items-center ${className}`}>{children}</div>;
}

export function AvatarImage({ src, alt, className }) {
  return <img className={`w-8 h-8 rounded-full object-cover ${className}`} src={src} alt={alt} />;
}

export function AvatarFallback({ children, className }) {
  return (
    <div className={`w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center ${className}`}>
      {children}
    </div>
  );
}

import React from "react";

export function Select({ children, ...props }) {
  return <select className="border p-2 rounded w-full" {...props}>{children}</select>;
}

export function SelectTrigger({ children, ...props }) {
  return <div {...props}>{children}</div>;
}

export function SelectValue({ children }) {
  return <span>{children}</span>;
}

export function SelectContent({ children }) {
  return <div className="absolute bg-white border rounded p-2">{children}</div>;
}

export function SelectItem({ value, children }) {
  return <option value={value}>{children}</option>;
}

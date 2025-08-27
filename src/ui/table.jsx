export function Table({ children }) {
  return <table className="min-w-full border">{children}</table>;
}
export function TableHead({ children }) {
  return <th className="border px-2 py-1 text-left">{children}</th>;
}
export function TableRow({ children }) {
  return <tr>{children}</tr>;
}
export function TableCell({ children }) {
  return <td className="border px-2 py-1">{children}</td>;
}
export function TableBody({ children }) {
  return <tbody>{children}</tbody>;
}
export function TableHeader({ children }) {
  return <thead>{children}</thead>;
}

import React, { useState } from "react";

export function Dialog({ children, open: propsOpen, onOpenChange }) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = propsOpen !== undefined;
  const open = isControlled ? propsOpen : internalOpen;

  const setOpen = (value) => {
    if (isControlled) {
      onOpenChange?.(value);
    } else {
      setInternalOpen(value);
    }
  };

  return (
    <div>
      {React.Children.map(children, (child) =>
        React.cloneElement(child, { open, setOpen })
      )}
    </div>
  );
}

export function DialogTrigger({ children, setOpen, asChild }) {
  if (asChild) {
    return React.Children.map(children, (child) =>
      React.cloneElement(child, {
        onClick: () => {
          setOpen(true);
          child.props.onClick?.();
        },
      })
    );
  }

  return <div onClick={() => setOpen(true)}>{children}</div>;
}

export function DialogContent({ children, open, setOpen, className }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
      <div className={`bg-white p-4 rounded ${className}`}>
        {children}
      </div>
    </div>
  );
}

export function DialogHeader({ children }) { return <div>{children}</div>; }
export function DialogTitle({ children }) { return <h2 className="text-lg font-bold">{children}</h2>; }
export function DialogDescription({ children }) { return <p className="text-sm text-gray-600">{children}</p>; }
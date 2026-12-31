import React from "react";

interface Props {
  children: React.ReactNode;
  className?: string;
  hasClip?: boolean;
  hasHoles?: boolean;
}

export const PaperContainer: React.FC<Props> = ({ children, className = "", hasClip = false, hasHoles = false }) => {
  return (
    <div className={`paper-bg relative rounded-sm p-6 md:p-8 lg:p-10 ${className}`}>
      {hasClip && <div className="paper-clip"></div>}
      
      {hasHoles && (
        <div className="absolute left-3 top-0 bottom-0 flex flex-col justify-evenly">
          <div className="punch-hole"></div>
          <div className="punch-hole"></div>
          <div className="punch-hole"></div>
          <div className="punch-hole"></div>
          <div className="punch-hole"></div>
        </div>
      )}
      
      <div className={hasHoles ? "pl-6" : ""}>
        {children}
      </div>
    </div>
  );
};

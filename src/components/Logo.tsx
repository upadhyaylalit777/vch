import React from "react";

export const Logo = ({ size = "medium" }: { size?: "small" | "medium" | "large" }) => {
  // Define size classes based on the size prop
  const sizeClasses = {
    small: "w-8 h-8 text-sm",
    medium: "w-12 h-12 text-base",
    large: "w-16 h-16 text-lg"
  };

  const selectedSize = sizeClasses[size];

  return (
    <div className="flex flex-col items-center">
      <div className={`${selectedSize} bg-primary rounded-lg flex items-center justify-center`}>
        <span className="text-primary-foreground font-bold">VH</span>
      </div>
      <span className="mt-2 font-semibold text-foreground text-xl">Volunteer Hub</span>
    </div>
  );
};
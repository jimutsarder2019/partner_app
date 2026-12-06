"use client";

function Spinner() {
  const myStyle = {
    border: "4px solid #f3f3f3", // Light grey
    borderTop: "4px solid #3498db", // Blue
    borderRadius: "50%",
    width: "50px",
    height: "50px",
    animation: "spin 2s linear infinite", // Apply the spin animation
    transform: "rotate(120deg)",
  };
  return <div style={myStyle}></div>;
}

export { Spinner };

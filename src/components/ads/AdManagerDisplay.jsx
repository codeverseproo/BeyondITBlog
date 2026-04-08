"use client";
import { useEffect } from "react";

export default function AdManagerDisplay({ className = "" }) {
  useEffect(() => {
    if (typeof window !== "undefined" && window.googletag) {
      window.googletag.cmd.push(function() { 
        window.googletag.display('div-gpt-ad-1775668461981-0'); 
      });
    }
  }, []);

  return (
    <div className={`w-full flex justify-center text-center overflow-hidden ${className}`} aria-hidden={true}>
      <div id='div-gpt-ad-1775668461981-0' style={{ minWidth: "250px", minHeight: "50px" }}></div>
    </div>
  );
}

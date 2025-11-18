"use client";

import { useEffect } from "react";
import { onCLS, onLCP, onTTFB, onINP } from "web-vitals";

export default function MetricsReporter() {
  useEffect(() => {
    onCLS(console.log);
    onLCP(console.log);
    onTTFB(console.log);
    onINP(console.log);
  }, []);
  return null;
}
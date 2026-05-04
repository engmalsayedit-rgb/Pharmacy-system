"use client";

import { useState, useEffect } from "react";

export default function FormattedDate({ date }: { date: string | Date }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <span className="opacity-0">Loading...</span>;

  return <span>{new Date(date).toLocaleDateString()}</span>;
}

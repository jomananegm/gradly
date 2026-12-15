"use client";
import { useEffect, useState } from "react";
import { PageEnter } from "@/components/PageEnter";
let visited = false;
export default function Template({ children }: { children: React.ReactNode }) {
  const [first] = useState(!visited);
  useEffect(() => { visited = true; }, []);
  return <PageEnter first={first}>{children}</PageEnter>;
}

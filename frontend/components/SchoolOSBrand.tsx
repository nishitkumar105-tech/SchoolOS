"use client";

import { Button } from "@/components/ui/button";

export function Brand({ onClick }: { onClick?: () => void }) {
  return <Button type="button" variant="ghost" className="brand" onClick={onClick} aria-label="SchoolOS home"><span className="brand-mark">S</span><span>SchoolOS</span></Button>;
}

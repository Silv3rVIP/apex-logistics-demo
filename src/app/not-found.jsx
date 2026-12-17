"use client";

import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center text-center p-6 animate-fadeIn">
      <div className="p-4 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 mb-4 border border-blue-500/20">
        <FileQuestion className="w-12 h-12" />
      </div>
      <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-2">
        404 - Stranica nije pronađena
      </h2>
      <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mb-6">
        Tražena stranica ne postoji ili je premještena. Provjerite URL ili se vratite na početnu kontrolnu tablu.
      </p>
      <Link href="/">
        <Button className="gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold">
          <ArrowLeft className="w-4 h-4" />
          Nazad na Početnu
        </Button>
      </Link>
    </div>
  );
}

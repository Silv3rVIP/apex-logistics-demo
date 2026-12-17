"use client";

import React from "react";

export default function GlobalError({ error, reset }) {
  return (
    <html lang="bs">
      <body className="min-h-screen flex items-center justify-center bg-[#090b10] text-slate-100 p-6 font-sans">
        <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-[#11141d] p-6 text-center space-y-4 shadow-2xl">
          <h1 className="text-lg font-bold text-white">Došlo je do kritične greške aplikacije</h1>
          <p className="text-xs text-slate-400">
            {error?.message || "Aplikacija je naišla na neočekivanu grešku u glavnom sloju."}
          </p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => reset?.()}
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer"
            >
              Pokušaj ponovo
            </button>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") window.location.assign("/");
              }}
              className="px-4 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-semibold cursor-pointer"
            >
              Početna stranica
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}

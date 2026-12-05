import React from 'react';

export const LoadingSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#071218] text-[#F5F7FA] p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-4 animate-pulse">
        {/* Header skeleton */}
        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-[14px] bg-[#10232B] border border-[#254049]" />
            <div className="space-y-2">
              <div className="h-5 w-36 rounded-lg bg-[#10232B]" />
              <div className="h-3 w-44 rounded-lg bg-[#0B1A21]" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-full bg-[#10232B]" />
            <div className="h-10 w-10 rounded-full bg-[#10232B]" />
          </div>
        </div>

        {/* Month selector skeleton */}
        <div className="h-[54px] rounded-[16px] bg-[#10232B] border border-[#254049]" />

        {/* Two cards skeleton */}
        <div className="grid grid-cols-2 gap-3">
          <div className="h-24 rounded-[18px] bg-[#10232B] border border-[#254049]" />
          <div className="h-24 rounded-[18px] bg-[#10232B] border border-[#254049]" />
        </div>

        {/* Main financial overview skeleton */}
        <div className="rounded-[22px] bg-[#10232B] border border-[#254049] p-5 space-y-5">
          <div className="flex items-center justify-between">
            <div className="h-5 w-36 rounded-lg bg-[#142A32]" />
            <div className="h-4 w-20 rounded-lg bg-[#142A32]" />
          </div>
          <div className="h-10 rounded-[14px] bg-[#0B1A21]" />
          <div className="space-y-2">
            <div className="h-12 w-52 rounded-xl bg-[#142A32]" />
            <div className="h-3.5 w-36 rounded-lg bg-[#142A32]" />
          </div>
          <div className="h-28 rounded-2xl bg-[#0B1A21]/70" />
          <div className="grid grid-cols-3 gap-2.5">
            <div className="h-20 rounded-[16px] bg-[#142A32]" />
            <div className="h-20 rounded-[16px] bg-[#142A32]" />
            <div className="h-20 rounded-[16px] bg-[#142A32]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="h-[52px] rounded-[14px] bg-[#00D68F]/25" />
            <div className="h-[52px] rounded-[14px] bg-[#142A32]" />
          </div>
        </div>
      </div>
    </div>
  );
};

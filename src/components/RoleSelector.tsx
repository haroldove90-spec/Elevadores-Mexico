import React from 'react';
import { useErpStore } from '../store/useErpStore';
import { BrandLogo } from './BrandLogo';

export const RoleSelector: React.FC = () => {
  const { roles, setActiveRole } = useErpStore();

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-12 sm:px-8">
      <div className="w-full max-w-5xl flex flex-col items-center">
        <div className="mb-10 sm:mb-12">
          <BrandLogo size="lg" />
        </div>

        <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {roles.map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => setActiveRole(role.id)}
              className="group min-h-[120px] sm:min-h-[140px] w-full rounded-xl border border-slate-200 bg-white p-5 sm:p-6 text-left flex items-center justify-center text-center transition-colors duration-150 hover:border-blue-700 hover:bg-blue-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer"
            >
              <span className="font-display text-base sm:text-lg font-semibold text-slate-900 group-hover:text-blue-800 text-balance leading-snug">
                {role.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
};

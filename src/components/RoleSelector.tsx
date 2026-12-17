import React from 'react';
import {
  Briefcase,
  Building2,
  PackageCheck,
  Receipt,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useErpStore } from '../store/useErpStore';
import { RoleId } from '../types/erp';
import { BrandLogo } from './BrandLogo';

const ROLE_ICONS: Record<RoleId, React.ComponentType<{ className?: string }>> = {
  admin: ShieldCheck,
  ventas: Briefcase,
  almacen: PackageCheck,
  operaciones: Wrench,
  facturacion: Receipt,
  cliente: Building2,
};

export const RoleSelector: React.FC = () => {
  const { roles, setActiveRole } = useErpStore();

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-12 sm:px-8">
      <div className="w-full max-w-5xl flex flex-col items-center">
        <div className="mb-10 sm:mb-12">
          <BrandLogo size="lg" />
        </div>

        <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {roles.map((role) => {
            const Icon = ROLE_ICONS[role.id];
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setActiveRole(role.id)}
                className="group min-h-[132px] sm:min-h-[150px] w-full rounded-xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col items-center justify-center gap-3 text-center transition-colors duration-150 hover:border-blue-700 hover:bg-blue-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer"
              >
                <Icon className="w-7 h-7 sm:w-8 sm:h-8 text-slate-700 group-hover:text-blue-700 transition-colors shrink-0" />
                <span className="font-display text-sm sm:text-base font-semibold text-slate-900 group-hover:text-blue-800 text-balance leading-snug">
                  {role.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </main>
  );
};

import React from 'react';
import { DashboardShell } from './components/DashboardShell';
import { RoleSelector } from './components/RoleSelector';
import { ErpProvider, useErpStore } from './store/useErpStore';

const RootView: React.FC = () => {
  const { activeRole } = useErpStore();
  return activeRole ? <DashboardShell /> : <RoleSelector />;
};

export default function App() {
  return (
    <ErpProvider>
      <RootView />
    </ErpProvider>
  );
}

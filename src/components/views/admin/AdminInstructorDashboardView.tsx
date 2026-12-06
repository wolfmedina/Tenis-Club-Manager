import React from 'react';
import { InstructorDashboardView } from './InstructorDashboardView';
import type { AdminModule } from '../../../types/tennis';

interface AdminInstructorDashboardViewProps {
  activeTab?: AdminModule | string;
  onNavigate?: (mod: AdminModule) => void;
}

export const AdminInstructorDashboardView: React.FC<AdminInstructorDashboardViewProps> = ({
  activeTab = 'inst_dashboard',
  onNavigate,
}) => {
  return <InstructorDashboardView activeModule={activeTab} onNavigate={onNavigate} />;
};

export { InstructorDashboardView };

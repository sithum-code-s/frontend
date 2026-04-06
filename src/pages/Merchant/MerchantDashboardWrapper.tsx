import React from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import MerchantDashboard from './index';

/**
 * Wrapper for merchant dashboard routes.
 * Reads the sub-page from the URL params and passes it to the dashboard.
 */
const MerchantDashboardWrapper: React.FC = () => {
  const { page, id } = useParams<{ page?: string; id?: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  // Logic to determine active view based on path
  let activePage = page || 'dashboard';
  const path = location.pathname;

  if (path.includes('/deals/create')) {
    activePage = 'deals-create';
  } else if (path.includes('/manage')) {
    activePage = 'deals-manage';
  } else if (path.includes('/edit')) {
    activePage = 'deals-edit';
  }

  return (
    <MerchantDashboard
      activePage={activePage}
      selectedId={id}
      onNavigate={(p) => navigate(p === 'dashboard' ? '/merchant-dashboard' : `/merchant-dashboard/${p}`)}
      onSwitchMode={() => navigate('/')}
    />
  );
};

export default MerchantDashboardWrapper;

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CampaignModal } from './components/CampaignModal';
import { LayoutShell } from './components/LayoutShell';
import { OrderDetailDrawer } from './components/OrderDetailDrawer';
import { OmsProvider, useOms } from './context/OmsContext';
import { BranchesScreen } from './screens/BranchesScreen';
import { BulkEventsScreen } from './screens/BulkEventsScreen';
import { CustomersLoyaltyScreen } from './screens/CustomersLoyaltyScreen';
import { InventoryRecipesScreen } from './screens/InventoryRecipesScreen';
import { MarketingScreen } from './screens/MarketingScreen';
import { OrdersKitchenScreen } from './screens/OrdersKitchenScreen';
import { OverviewScreen } from './screens/OverviewScreen';
import { PosBillingScreen } from './screens/PosBillingScreen';
import { ProductsPricingScreen } from './screens/ProductsPricingScreen';
import { ReportsAnalyticsScreen } from './screens/ReportsAnalyticsScreen';
import { SettingsRolesScreen } from './screens/SettingsRolesScreen';
import { TopPicksReviewsScreen } from './screens/TopPicksReviewsScreen';

function ActiveScreenRouter() {
  const { activeModule } = useOms();

  switch (activeModule) {
    case 'overview':
      return <OverviewScreen />;
    case 'orders':
      return <OrdersKitchenScreen />;
    case 'products':
      return <ProductsPricingScreen />;
    case 'pos':
      return <PosBillingScreen />;
    case 'bulk-events':
      return <BulkEventsScreen />;
    case 'top-picks-reviews':
      return <TopPicksReviewsScreen />;
    case 'customers':
      return <CustomersLoyaltyScreen />;
    case 'inventory':
      return <InventoryRecipesScreen />;
    case 'marketing':
      return <MarketingScreen />;
    case 'reports':
      return <ReportsAnalyticsScreen />;
    case 'branches':
      return <BranchesScreen />;
    case 'settings':
      return <SettingsRolesScreen />;
    default:
      return <OverviewScreen />;
  }
}

export default function App() {
  return (
    <OmsProvider>
      <LayoutShell>
        <ActiveScreenRouter />
      </LayoutShell>
      <CampaignModal />
      <OrderDetailDrawer />
    </OmsProvider>
  );
}

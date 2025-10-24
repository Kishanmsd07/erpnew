import { Routes } from '@angular/router';
import { SupplierPanelsComponent } from './Components/supplier-panels/supplier-panels.component';
import { SupplierListComponent } from './Components/supplier-panel/supplier-list/supplier-list.component';
import { OrderListComponent } from './Components/supplier-panel/order-list/order-list.component';
import { PurchaseOrderComponent } from './Components/supplier-panel/purchase-order/purchase-order.component';
import { SupplierItemFormComponent } from './Components/supplier-panel/supplier-item-form/supplier-item-form.component';


export const routes: Routes = [
  // Supplier Panel main page with nav
  { path: 'Supplier-Panel', component: SupplierPanelsComponent },

  // Child pages full screen, nav hidden
  { path: 'suppliers', component: SupplierListComponent },
  { path: 'purchase-orders', component: OrderListComponent },
  { path: 'purchase-orders/new', component: PurchaseOrderComponent },
  { path: 'supplier-item', component: SupplierItemFormComponent },

  

  { path: '', redirectTo: 'Supplier-Panel', pathMatch: 'full' },
  { path: '**', redirectTo: 'Supplier-Panel' }
];

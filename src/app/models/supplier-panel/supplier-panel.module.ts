import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

// ✅ Correct relative imports
import { SupplierListComponent } from '../../Components/supplier-panel/supplier-list/supplier-list.component';
import { PurchaseOrderComponent } from '../../Components/supplier-panel/purchase-order/purchase-order.component';
import { OrderListComponent } from '../../Components/supplier-panel/order-list/order-list.component';
import { SupplierItemFormComponent } from '../../Components/supplier-panel/supplier-item-form/supplier-item-form.component';


@NgModule({
  imports: [
    CommonModule,
    // 👇 since these are standalone components
    SupplierListComponent,
    PurchaseOrderComponent,
    OrderListComponent,
    SupplierItemFormComponent
  ],
  exports: [
    // 👇 export them so that router or other modules can use them
    SupplierListComponent,
    PurchaseOrderComponent,
    OrderListComponent,
    SupplierItemFormComponent
  ]
})
export class SupplierPanelModule {}

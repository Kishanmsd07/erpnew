import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SupplierPanelService } from '../../../services/supplier-panel.service';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface Supplier {
  id: number;
  name: string;
  mobile: string;
  email: string;
  address: string;
  type: 'Veg' | 'Groc';
}

interface OrderItem {
  productName: string;
  productType: string;
  unitType: string;
  quantity: number; // backend-compatible
  pricePerUnit: number;
  totalAmount: number;
}

interface PurchaseOrderResponse {
  id: number;
  supplierId: number;
  items: OrderItem[];
  reference?: string;
  totalAmount: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  date: string | Date;
}

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.css']
})
export class OrderListComponent implements OnInit {

  suppliers: Supplier[] = [];
  orders: PurchaseOrderResponse[] = [];
  isBrowser = false;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private supplierService: SupplierPanelService
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      this.loadSuppliers();
      this.loadOrders();
    }
  }

  loadSuppliers() {
    this.supplierService.getSuppliers().subscribe(data => {
      this.suppliers = data;
    });
  }

  loadOrders() {
    this.supplierService.getOrders().subscribe(orders => {
      this.orders = orders.map(o => ({ ...o, date: new Date(o.date) }));
    });
  }

  getSupplierName(id: number): string {
    const supplier = this.suppliers.find(s => s.id === id);
    return supplier ? supplier.name : 'Unknown';
  }

  getOrderTotal(order: PurchaseOrderResponse): number {
    return order.items.reduce((sum, item) => sum + (item.quantity * item.pricePerUnit), 0);
  }

  respondToOrder(order: PurchaseOrderResponse, action: 'accept' | 'reject') {
    if (!this.isBrowser) return;
    this.supplierService.respondToOrder(order.id, action).subscribe(() => {
      order.status = action === 'accept' ? 'ACCEPTED' : 'REJECTED';
      alert(`Order ${action}ed successfully!`);
    });
  }

  generatePDF(order: PurchaseOrderResponse) {
    const supplier = this.suppliers.find(s => s.id === order.supplierId);
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFontSize(10);
    doc.text(`Supplier: ${supplier?.name || 'Unknown'}`, 14, 16);
    doc.text(`Reference: ${order.reference || '-'}`, 14, 22);
    doc.text(`Status: ${order.status}`, 14, 28);
    doc.text(`Date: ${order.date instanceof Date ? order.date.toLocaleDateString() : order.date}`, 14, 34);

    const addressText = `Address: ${supplier?.address || '-'}`;
    const splitAddress = doc.splitTextToSize(addressText, 80);
    doc.text(splitAddress, pageWidth - 14 - 80, 16);

    const tableData = order.items.map(item => [
      item.productName,
      item.productType,
      item.unitType,
      item.quantity,
      item.pricePerUnit,
      item.quantity * item.pricePerUnit
    ]);

    autoTable(doc, {
      head: [['Product', 'Category', 'Unit', 'Qty', 'Price', 'Total']],
      body: tableData,
      startY: 45,
      styles: { fontSize: 9 }
    });

    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.text(`Total Amount: ${this.getOrderTotal(order)}`, 14, finalY);

    const sigY = finalY + 20;
    const sigWidth = 50;
    doc.text('Prepared by:', 14, sigY);
    doc.text('____________________', 14, sigY + 6);
    doc.text('Delivered by:', pageWidth / 2 - sigWidth / 2, sigY);
    doc.text('____________________', pageWidth / 2 - sigWidth / 2, sigY + 6);
    doc.text('Received by:', pageWidth - 14 - sigWidth, sigY);
    doc.text('____________________', pageWidth - 14 - sigWidth, sigY + 6);

    doc.save(`purchase_order_${order.id}.pdf`);
  }
}

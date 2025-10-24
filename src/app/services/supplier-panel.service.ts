import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of, catchError } from 'rxjs';

// ---------------- ENTITIES ----------------
export interface Supplier {
  id: number;
  name: string;
  mobile: string;
  email: string;
  address: string;
  type: 'Veg' | 'Groc';
}

export interface OrderItem {
  productName: string;
  productType: string;
  unitType: string;
  quantity: number;
  pricePerUnit: number; // backend-compatible
  totalAmount: number;
}

export interface PurchaseOrderResponse {
  id: number;
  supplierId: number;
  items: OrderItem[];
  reference?: string;
  totalAmount: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  date: string | Date;
}

export interface SupplierItemRequest {
  productName: string;
  productType: string;
  unitType: string;
  quantity: number;
  pricePerUnit: number;
}

export interface SupplierItem extends SupplierItemRequest {
  id: number;
}

// ---------------- SERVICE ----------------
@Injectable({ providedIn: 'root' })
export class SupplierPanelService {
  private baseUrl = 'http://localhost:8083';
  private useMock = true;

  // ---------------- MOCK DATA ----------------
  private mockSuppliers: Supplier[] = [
    { id: 1, name: 'Supplier A', mobile: '1234567890', email: 'a@supplier.com', address: 'City A', type: 'Veg' },
    { id: 2, name: 'Supplier B', mobile: '9876543210', email: 'b@supplier.com', address: 'City B', type: 'Groc' }
  ];

  private mockOrders: PurchaseOrderResponse[] = [
    {
      id: 1,
      supplierId: 1,
      items: [
        { productName: 'Tomato', productType: 'VEGETABLE', unitType: 'KG', quantity: 10, pricePerUnit: 40, totalAmount: 400 }
      ],
      reference: 'REF-001',
      totalAmount: 400,
      status: 'PENDING',
      date: new Date()
    },
    {
      id: 2,
      supplierId: 2,
      items: [
        { productName: 'Banana', productType: 'FRUIT', unitType: 'KG', quantity: 5, pricePerUnit: 60, totalAmount: 300 }
      ],
      reference: 'REF-002',
      totalAmount: 300,
      status: 'PENDING',
      date: new Date()
    }
  ];

  private mockItems: SupplierItem[] = [
    { id: 1, productName: 'Tomato', productType: 'VEGETABLE', unitType: 'KG', quantity: 50, pricePerUnit: 40 },
    { id: 2, productName: 'Banana', productType: 'FRUIT', unitType: 'KG', quantity: 20, pricePerUnit: 60 }
  ];

  private nextItemId = 3;

  constructor(private http: HttpClient) {}

  // ---------------- HEADERS ----------------
  private getHeaders() {
    const token = localStorage.getItem('jwtToken');
    return { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) };
  }

  // ---------------- SUPPLIERS ----------------
  getSuppliers(): Observable<Supplier[]> {
    if (this.useMock) return of(this.mockSuppliers);

    return this.http.get<Supplier[]>(`${this.baseUrl}/supplier`, this.getHeaders())
      .pipe(catchError(() => of(this.mockSuppliers)));
  }

  // ---------------- ITEMS ----------------
  getItems(): Observable<SupplierItem[]> {
    if (this.useMock) return of(this.mockItems);

    return this.http.get<SupplierItem[]>(`${this.baseUrl}/supplier/items`, this.getHeaders())
      .pipe(catchError(() => of(this.mockItems)));
  }

  addItem(item: SupplierItemRequest): Observable<any> {
    if (this.useMock) {
      const newItem: SupplierItem = { ...item, id: this.nextItemId++ };
      this.mockItems.push(newItem);
      return of({ message: 'Item added successfully (mock)' });
    }

    return this.http.post(`${this.baseUrl}/supplier/items`, item, this.getHeaders())
      .pipe(catchError(() => {
        const newItem: SupplierItem = { ...item, id: this.nextItemId++ };
        this.mockItems.push(newItem);
        return of({ message: 'Item added successfully (mock fallback)' });
      }));
  }

  updateItem(id: number, updatedItem: SupplierItemRequest): Observable<any> {
    if (this.useMock) {
      const index = this.mockItems.findIndex(i => i.id === id);
      if (index !== -1) {
        this.mockItems[index] = { ...this.mockItems[index], ...updatedItem };
        return of({ message: 'Item updated successfully (mock)' });
      }
      return of({ message: 'Item not found (mock)' });
    }

    return this.http.put(`${this.baseUrl}/supplier/items/${id}`, updatedItem, this.getHeaders())
      .pipe(catchError(() => {
        const index = this.mockItems.findIndex(i => i.id === id);
        if (index !== -1) {
          this.mockItems[index] = { ...this.mockItems[index], ...updatedItem };
          return of({ message: 'Item updated successfully (mock fallback)' });
        }
        return of({ message: 'Item not found (mock fallback)' });
      }));
  }

  deleteItem(id: number): Observable<any> {
    if (this.useMock) {
      const index = this.mockItems.findIndex(i => i.id === id);
      if (index !== -1) {
        this.mockItems.splice(index, 1);
        return of({ message: 'Item deleted successfully (mock)' });
      }
      return of({ message: 'Item not found (mock)' });
    }

    return this.http.delete(`${this.baseUrl}/supplier/items/${id}`, this.getHeaders())
      .pipe(catchError(() => {
        const index = this.mockItems.findIndex(i => i.id === id);
        if (index !== -1) {
          this.mockItems.splice(index, 1);
          return of({ message: 'Item deleted successfully (mock fallback)' });
        }
        return of({ message: 'Item not found (mock fallback)' });
      }));
  }

  // ---------------- ORDERS ----------------
  getOrders(): Observable<PurchaseOrderResponse[]> {
    if (this.useMock) return of(this.mockOrders);

    return this.http.get<PurchaseOrderResponse[]>(`${this.baseUrl}/supplier/orders`, this.getHeaders())
      .pipe(catchError(() => of(this.mockOrders)));
  }

  respondToOrder(orderId: number | string, action: 'accept' | 'reject'): Observable<any> {
    if (this.useMock) {
      const order = this.mockOrders.find(o => o.id === +orderId);
      if (order) {
        order.status = action === 'accept' ? 'ACCEPTED' : 'REJECTED';
        return of({ message: `Order ${action}ed successfully (mock)` });
      }
      return of({ message: 'Order not found (mock)' });
    }

    return this.http.post(`${this.baseUrl}/supplier/orders/${orderId}/${action}`, {}, this.getHeaders())
      .pipe(catchError(() => {
        const order = this.mockOrders.find(o => o.id === +orderId);
        if (order) {
          order.status = action === 'accept' ? 'ACCEPTED' : 'REJECTED';
          return of({ message: `Order ${action}ed successfully (mock fallback)` });
        }
        return of({ message: 'Order not found (mock fallback)' });
      }));
  }
}

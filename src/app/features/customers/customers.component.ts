// File Path: src/app/features/customers/customers.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CustomerService } from '../../core/services/customer.service';
import { Customer } from '../../core/models/customer.model';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss']
})
export class CustomersComponent implements OnInit {
  private customerService = inject(CustomerService);
  private fb = inject(FormBuilder);

  customers = signal<Customer[]>([]);
  showPanel = signal(false);
  selectedCustomer = signal<Customer | null>(null);
  isLoading = signal(true);
  error = signal('');

  // 1. Use fb.nonNullable.group to ensure types are strictly 'string' instead of 'string | null'
  customerForm = this.fb.nonNullable.group({
    company: ['', Validators.required],
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    address: ['']
  });

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.isLoading.set(true);
    this.customerService.getCustomers().subscribe({
      next: (data: any) => {
        const list = data?.Data || data?.data || (Array.isArray(data) ? data : []);
        this.customers.set(list);
        this.isLoading.set(false);
      },
      error: (err: any) => {
        this.error.set(err.message || 'Error loading customers');
        this.isLoading.set(false);
      }
    });
  }

  submit(): void {
    if (this.customerForm.valid) {
      // 2. Use getRawValue() to extract a strongly typed non-partial request object
      const requestData = this.customerForm.getRawValue();
      
      this.customerService.createCustomer(requestData).subscribe({
        next: () => {
          this.showPanel.set(false);
          this.loadCustomers();
        },
        error: (err: any) => console.error(err)
      });
    }
  }
}
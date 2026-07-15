// FILE: src/app/features/customers/customers.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { CustomerService } from '../../core/services/customer.service';
import { StudioService } from '../../core/services/studio.service';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss']
})
export class CustomersComponent implements OnInit {
  private customerService = inject(CustomerService);
  private studioService = inject(StudioService);
  private fb = inject(FormBuilder);

  customers = signal<any[]>([]);
  studios = signal<any[]>([]);
  showPanel = signal(false);
  selectedCustomer = signal<any>(null);
  isLoading = signal(true);
  error = signal('');
  customerForm!: FormGroup;

  ngOnInit(): void {
    this.initForm();
    this.loadCustomers();
    this.loadStudios();
  }

  initForm(): void {
    this.customerForm = this.fb.group({
      studioId: [null as number | null, Validators.required],
      coupleName: ['', Validators.required],
      brideName: [''],
      groomName: [''],
      phonePrimary: [''],
      phoneSecondary: [''],
      email: ['', [Validators.required, Validators.email]],
      address: [''],
      eventLocation: [''],
      packageType: [''],
      notes: ['']
    });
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

  loadStudios(): void {
    this.studioService.getStudios().subscribe({
      next: (data: any) => {
        const list = data?.Data || data?.data || (Array.isArray(data) ? data : []);
        this.studios.set(list);
      }
    });
  }

  editCustomer(customer: any): void {
    this.selectedCustomer.set(customer);
    this.customerForm.patchValue({
      studioId: customer.studioId || customer.StudioId,
      coupleName: customer.coupleName || customer.CoupleName,
      brideName: customer.brideName || customer.BrideName,
      groomName: customer.groomName || customer.GroomName,
      phonePrimary: customer.phonePrimary || customer.PhonePrimary,
      phoneSecondary: customer.phoneSecondary || customer.PhoneSecondary,
      email: customer.email || customer.Email,
      address: customer.address || customer.Address,
      eventLocation: customer.eventLocation || customer.EventLocation,
      packageType: customer.packageType || customer.PackageType,
      notes: customer.notes || customer.Notes
    });
    this.showPanel.set(true);
  }

  deleteCustomer(id: any): void {
    if (confirm('Are you sure you want to delete this customer?')) {
      this.customerService.deleteCustomer(id.toString()).subscribe({
        next: () => this.loadCustomers(),
        error: (err) => console.error(err)
      });
    }
  }

submit(): void {
  if (this.customerForm.valid) {
    const formValue = this.customerForm.value;

    const requestData: any = {
      // PascalCase mapping
      StudioId: Number(formValue.studioId),
      CoupleName: formValue.coupleName,
      BrideName: formValue.brideName || '',
      GroomName: formValue.groomName || '',
      PhonePrimary: formValue.phonePrimary || '',
      PhoneSecondary: formValue.phoneSecondary || '',
      Email: formValue.email,
      Address: formValue.address || '',
      EventLocation: formValue.eventLocation || '',
      PackageType: formValue.packageType || '',
      Notes: formValue.notes || '',

      // Fallbacks to prevent .NET Validation 400 errors on missing fields
      EventDate: null,
      DataReceivedDate: null,
      RawDataLocation: '',
      VideoTypes: [],
      ReferredBy: '',

      // camelCase mapping
      studioId: Number(formValue.studioId),
      coupleName: formValue.coupleName,
      brideName: formValue.brideName || '',
      groomName: formValue.groomName || '',
      phonePrimary: formValue.phonePrimary || '',
      phoneSecondary: formValue.phoneSecondary || '',
      email: formValue.email,
      address: formValue.address || '',
      eventLocation: formValue.eventLocation || '',
      packageType: formValue.packageType || '',
      notes: formValue.notes || '',

      eventDate: null,
      dataReceivedDate: null,
      rawDataLocation: '',
      videoTypes: [],
      referredBy: ''
    };

    const selected = this.selectedCustomer();
    if (selected) {
      const id = selected.id || selected.Id;

      const updatePayload: any = {
        id: id,
        Id: id,
        ...requestData
      };

      this.customerService.updateCustomer(updatePayload).subscribe({
        next: () => {
          this.showPanel.set(false);
          this.selectedCustomer.set(null);
          this.customerForm.reset();
          this.loadCustomers();
        },
        error: (err: any) => console.error('Update failed:', err)
      });
    } else {
      this.customerService.createCustomer(requestData).subscribe({
        next: () => {
          this.showPanel.set(false);
          this.customerForm.reset();
          this.loadCustomers();
        },
        error: (err: any) => console.error('Save failed:', err)
      });
    }
  }
}}

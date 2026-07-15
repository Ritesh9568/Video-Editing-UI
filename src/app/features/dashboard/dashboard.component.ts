// FILE: src/app/features/dashboard/dashboard.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DashboardService } from '../../core/services/dashboard.service';
import { CustomerService } from '../../core/services/customer.service';
import { StaffService } from '../../core/services/staff.service';
import { StudioService } from '../../core/services/studio.service';

// PrimeNG Modules
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { AvatarModule } from 'primeng/avatar';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { DatePickerModule } from 'primeng/datepicker'; // Migrated from 'primeng/calendar'
import { TimelineModule } from 'primeng/timeline';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ChartModule,
    TableModule,
    AvatarModule,
    TagModule,
    ButtonModule,
    MessageModule,
    BreadcrumbModule,
    DatePickerModule, // Migrated from CalendarModule
    TimelineModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  private auth = inject(AuthService);
  private dashboardService = inject(DashboardService);
  private customerService = inject(CustomerService);
  private staffService = inject(StaffService);
  private studioService = inject(StudioService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  stats = signal<any>(null);
  isLoading = signal(true);
  error = signal('');
  role = this.auth.role;

  // Modals status & drop data signals
  showCustomerModal = signal(false);
  showStaffModal = signal(false);
  studios = signal<any[]>([]);

  customerForm!: FormGroup;
  staffForm!: FormGroup;

  // PrimeNG Dynamic Binding Datasets
  breadcrumbItems: MenuItem[] = [];
  taskChartData: any;
  taskChartOptions: any;
  deliverableChartData: any;
  deliverableChartOptions: any;
  recentActivities: any[] = [];
  editorsList: any[] = [];

  ngOnInit(): void {
    this.initForms();
    this.loadStats();
    this.initBreadcrumbs();
    this.initCharts();
    this.initTimeline();
    this.loadEditors();
    if (this.role() === 'owner') {
      this.loadStudios();
    }
  }

  initForms(): void {
    this.customerForm = this.fb.group({
      studioId: [null as number | null, Validators.required],
      coupleName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]]
    });

    this.staffForm = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      role: ['editor', Validators.required]
    });
  }

  initBreadcrumbs(): void {
    this.breadcrumbItems = [
      { label: 'Workspace' },
      { label: 'Dashboard', routerLink: '/dashboard' }
    ];
  }

  initCharts(): void {
    // 1. Task Completion Ring (Doughnut Chart)
    this.taskChartData = {
      labels: ['Completed', 'In Progress', 'Assigned', 'Revision'],
      datasets: [
        {
          data: [14, 8, 4, 2],
          backgroundColor: ['#10b981', '#4f46e5', '#3b82f6', '#f59e0b'],
          hoverBackgroundColor: ['#059669', '#3730a3', '#2563eb', '#d97706']
        }
      ]
    };

    this.taskChartOptions = {
      cutout: '70%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            boxWidth: 10,
            usePointStyle: true,
            color: '#475569',
            font: { size: 11, weight: '500' }
          }
        }
      },
      responsive: true,
      maintainAspectRatio: false
    };

    // 2. Deliverables Status (Bar Chart)
    this.deliverableChartData = {
      labels: ['Draft', 'In Review', 'Approved', 'Delivered'],
      datasets: [
        {
          label: 'Deliverables Status',
          data: [6, 12, 18, 9],
          backgroundColor: 'rgba(79, 70, 229, 0.8)',
          borderColor: '#4f46e5',
          borderWidth: 1,
          borderRadius: 6
        }
      ]
    };

    this.deliverableChartOptions = {
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { color: '#64748b', font: { size: 11 } },
          grid: { color: '#f1f5f9' }
        },
        x: {
          ticks: { color: '#64748b', font: { size: 11 } },
          grid: { display: false }
        }
      },
      responsive: true,
      maintainAspectRatio: false
    };
  }

  initTimeline(): void {
    this.recentActivities = [
      { date: '10:45 AM', description: 'Project Alpha marked as completed', icon: 'pi pi-check', color: '#10b981' },
      { date: '09:15 AM', description: 'Alice uploaded highlights Draft V2', icon: 'pi pi-cloud-upload', color: '#3b82f6' },
      { date: 'Yesterday', description: 'Bob logged 4 hours on Event B', icon: 'pi pi-clock', color: '#f59e0b' }
    ];
  }

  loadEditors(): void {
    this.staffService.getStaffList().subscribe({
      next: (data: any) => {
        const list = data?.Data || data?.data || (Array.isArray(data) ? data : data || []);
        this.editorsList = (Array.isArray(list) ? list : []).slice(0, 8).map((m: any) => ({
          name: m.fullName || m.FullName || m.email || m.Email || 'Unknown',
          activeTasks: m.activeTasks ?? 0,
          status: m.status ?? (m.isOnline ? 'Available' : 'Offline'),
          severity: (m.role || m.Role) === 'shooter' ? 'warning' : 'success',
          initials: ((m.fullName || m.FullName || '') as string).split(' ').map((p: any) => p[0]).slice(0, 2).join('') || ((m.email || m.Email || '').slice(0, 2).toUpperCase())
        }));
      },
      error: (err: any) => {
        console.error('Failed to load staff editors', err);
        this.editorsList = [];
      }
    });
  }

  loadStats(): void {
    this.isLoading.set(true);
    this.dashboardService.getStats().subscribe({
      next: (data: any) => {
        const normalized = {
          totalProjects: data?.TotalProjects ?? data?.totalProjects ?? 0,
          totalTasks: data?.TotalTasks ?? data?.totalTasks ?? 0,
          pendingTasks: data?.PendingTasks ?? data?.pendingTasks ?? 0,
          inProgressTasks: data?.InProgressTasks ?? data?.inProgressTasks ?? 0,
          completedTasks: data?.CompletedTasks ?? data?.completedTasks ?? 0,
          activeTasks: (data?.TotalTasks ?? data?.totalTasks ?? 0) - (data?.CompletedTasks ?? data?.completedTasks ?? 0),
          pendingDeliverables: data?.PendingTasks ?? data?.pendingTasks ?? 0,
          revenue: data?.Revenue ?? data?.revenue ?? 0,
          recentTasks: data?.RecentTasks ?? data?.recentTasks ?? [],
          recentProjects: data?.RecentProjects ?? data?.recentProjects ?? []
        };
        this.stats.set(normalized);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set(err.message || 'Failed to load dashboard data');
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

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  openCustomerModal(): void {
    this.customerForm.reset();
    this.showCustomerModal.set(true);
  }

  openStaffModal(): void {
    this.staffForm.reset({ role: 'editor' });
    this.showStaffModal.set(true);
  }

  submitCustomerShortcut(): void {
    if (this.customerForm.valid) {
      const formVal = this.customerForm.value;

      const payload: any = {
        StudioId: Number(formVal.studioId),
        CoupleName: formVal.coupleName,
        Email: formVal.email,

        BrideName: '',
        GroomName: '',
        PhonePrimary: '',
        PhoneSecondary: '',
        Address: '',
        EventDate: null,
        EventLocation: '',
        DataReceivedDate: null,
        RawDataLocation: '',
        PackageType: '',
        VideoTypes: [],
        ReferredBy: '',
        Notes: ''
      };

      this.customerService.createCustomer(payload).subscribe({
        next: () => {
          this.showCustomerModal.set(false);
          this.loadStats();
        },
        error: (err) => console.error('Failed to create customer shortcut', err)
      });
    }
  }

  submitStaffShortcut(): void {
    if (this.staffForm.valid) {
      const formVal = this.staffForm.value;

      const payload: any = {
        FullName: formVal.fullName,
        Email: formVal.email,
        Role: formVal.role,

        StudioId: null,
        Phone: '',
        Notes: ''
      };

      this.staffService.createStaff(payload).subscribe({
        next: () => {
          this.showStaffModal.set(false);
          this.loadStats();
        },
        error: (err) => console.error('Failed to create staff shortcut', err)
      });
    }
  }
}

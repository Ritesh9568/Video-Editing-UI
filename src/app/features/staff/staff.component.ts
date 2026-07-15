// FILE: src/app/features/staff/staff.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StaffService } from '../../core/services/staff.service';
import { StudioService } from '../../core/services/studio.service';

@Component({
  selector: 'app-staff',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './staff.component.html',
  styleUrls: ['./staff.component.scss']
})
export class StaffComponent implements OnInit {
  private staffService = inject(StaffService);
  private studioService = inject(StudioService);
  private fb = inject(FormBuilder);

  staff = signal<any[]>([]);
  studios = signal<any[]>([]);
  showModal = signal(false);
  selectedStaff = signal<any>(null);
  isLoading = signal(false);
  staffForm!: FormGroup;

  ngOnInit(): void {
    this.initForm();
    this.loadStaff();
    this.loadStudios();
  }

  initForm(): void {
    this.staffForm = this.fb.group({
      fullName: ['', Validators.required],
      role: ['editor', Validators.required],
      studioId: [null as number | null],
      phone: [''],
      email: ['', [Validators.required, Validators.email]],
      notes: ['']
    });
  }

  loadStaff(): void {
    this.isLoading.set(true);
    this.staffService.getStaffList().subscribe({
      next: (data: any) => {
        const list = data?.Data || data?.data || (Array.isArray(data) ? data : []);
        this.staff.set(list);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error(err);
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

  updateRole(staffId: number, newRole: string) {
    this.staffService.getByIdAsync(staffId).subscribe({
      next: (staff: any) => {
        const val = staff?.Data || staff?.data || staff;
        const requestPayload = {
          fullName: val.fullName || val.FullName,
          role: newRole,
          studioId: val.studioId || val.StudioId,
          phone: val.phone || val.Phone || '',
          email: val.email || val.Email || '',
          notes: val.notes || val.Notes || ''
        };
        this.staffService.updateStaff(staffId.toString(), requestPayload).subscribe({
          next: () => this.loadStaff(),
          error: (err) => console.error(err)
        });
      }
    });
  }

  editStaff(member: any): void {
    this.selectedStaff.set(member);
    this.staffForm.patchValue({
      fullName: member.fullName || member.FullName,
      role: member.role || member.Role,
      studioId: member.studioId || member.StudioId,
      phone: member.phone || member.Phone,
      email: member.email || member.Email,
      notes: member.notes || member.Notes
    });
    this.showModal.set(true);
  }

  deleteStaff(id: any): void {
    if (confirm('Are you sure you want to remove this staff member?')) {
      this.staffService.deleteStaff(id.toString()).subscribe({
        next: () => this.loadStaff(),
        error: (err) => console.error(err)
      });
    }
  }

  submit(): void {
    if (this.staffForm.valid) {
      const formVal = this.staffForm.value;
      const payload = {
        fullName: formVal.fullName,
        role: formVal.role,
        studioId: formVal.studioId ? Number(formVal.studioId) : null,
        phone: formVal.phone || '',
        email: formVal.email,
        notes: formVal.notes || ''
      };

      const selected = this.selectedStaff();
      if (selected) {
        const id = selected.id || selected.Id;
        this.staffService.updateStaff(id.toString(), payload).subscribe({
          next: () => {
            this.showModal.set(false);
            this.selectedStaff.set(null);
            this.staffForm.reset({ role: 'editor' });
            this.loadStaff();
          },
          error: (err) => console.error(err)
        });
      } else {
        this.staffService.createStaff(payload).subscribe({
          next: () => {
            this.showModal.set(false);
            this.staffForm.reset({ role: 'editor' });
            this.loadStaff();
          },
          error: (err) => console.error(err)
        });
      }
    }
  }
}
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-staff',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './staff.component.html',
  styleUrls: ['./staff.component.scss']
})
export class StaffComponent {
  staff = signal<any[]>([
    { id: 1, name: 'Alice Smith', email: 'alice@example.com', role: 'editor', activeTasks: 5, lastActive: '2026-05-15' },
    { id: 2, name: 'Bob Jones', email: 'bob@example.com', role: 'shooter', activeTasks: 2, lastActive: '2026-05-14' }
  ]);
  showModal = signal(false);
  isLoading = signal(false);

  staffForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.staffForm = this.fb.group({
      name: [''],
      email: [''],
      role: ['editor'],
      phone: ['']
    });
  }

  updateRole(staffId: number, newRole: string) {
    // call staffService.updateRole()
  }
}

// FILE: src/app/features/worklogs/worklogs.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { WorkLogService } from '../../core/services/worklog.service';
import { ProjectService } from '../../core/services/project.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-worklogs',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './worklogs.component.html',
  styleUrls: ['./worklogs.component.scss']
})
export class WorklogsComponent implements OnInit {
  private workLogService = inject(WorkLogService);
  private projectService = inject(ProjectService);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);

  logs = signal<any[]>([]);
  projects = signal<any[]>([]);
  showForm = signal(false);
  workLogForm!: FormGroup;

  ngOnInit(): void {
    this.initForm();
    this.loadWorkLogs();
    this.loadProjects();
  }

  initForm(): void {
    this.workLogForm = this.fb.group({
      projectId: [null as number | null],
      logDate: [new Date().toISOString().substring(0, 10), Validators.required],
      logType: ['work', Validators.required],
      hours: [null, [Validators.required, Validators.min(0.1)]],
      workSummary: ['', Validators.required]
    });
  }

  loadWorkLogs(): void {
    const currentStaffId = this.authService.user()?.id;
    const userRole = (this.authService.role() || '').toLowerCase();
    
    if (userRole === 'owner' || userRole === 'head') {
      this.workLogService.getWorkLogs().subscribe({
        next: (data: any) => {
          const list = data?.Data || data?.data || (Array.isArray(data) ? data : []);
          this.logs.set(list);
        }
      });
    } else if (currentStaffId) {
      this.workLogService.getByStaffAsync(Number(currentStaffId)).subscribe({
        next: (data: any) => {
          const list = data?.Data || data?.data || (Array.isArray(data) ? data : []);
          this.logs.set(list);
        }
      });
    }
  }

  loadProjects(): void {
    this.projectService.getProjects().subscribe({
      next: (data: any) => {
        const list = data?.Data || data?.data || (Array.isArray(data) ? data : []);
        this.projects.set(list);
      }
    });
  }

  getHours(log: any): string {
    const mins = log.minutesWorked || log.MinutesWorked;
    return mins ? (mins / 60).toFixed(1) : '0.0';
  }

  submitWorkLog(): void {
    if (this.workLogForm.valid) {
      const val = this.workLogForm.value;
      const staffId = Number(this.authService.user()?.id || 0);

      const requestPayload = {
        StaffId: staffId,
        ProjectId: val.projectId ? Number(val.projectId) : null,
        LogDate: new Date(val.logDate).toISOString(),
        LogType: val.logType,
        MinutesWorked: Math.round(Number(val.hours) * 60),
        WorkSummary: val.workSummary,
        DayOfWeek: new Date(val.logDate).toLocaleDateString('en-US', { weekday: 'short' }),
        ExtraNotes: ''
      };

      this.workLogService.addWorkLog(requestPayload).subscribe({
        next: () => {
          this.showForm.set(false);
          this.workLogForm.reset({
            logDate: new Date().toISOString().substring(0, 10),
            logType: 'work'
          });
          this.loadWorkLogs();
        },
        error: (err) => console.error('Error logging work log', err)
      });
    }
  }
}
// FILE: src/app/features/tasks/tasks.component.ts
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormControl, Validators, FormGroup } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TaskService } from '../../core/services/task.service';
import { ProjectService } from '../../core/services/project.service';
import { StaffService } from '../../core/services/staff.service';
import { AuthService } from '../../core/services/auth.service';
import { debounceTime, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './tasks.component.html',
  styleUrls: ['./tasks.component.scss']
})
export class TasksComponent implements OnInit {
  private taskService = inject(TaskService);
  private projectService = inject(ProjectService);
  private staffService = inject(StaffService);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);

  tasks = signal<any[]>([]);
  projectsList = signal<any[]>([]);
  staffList = signal<any[]>([]);
  filters = signal<any>({});
  selectedTask = signal<any>(null);
  isLoading = signal(true);
  showAddModal = signal(false);
  error = signal('');

  role = this.auth.role;
  isOwnerOrHead = computed(() => ['owner','head'].includes((this.role() || '').toLowerCase()));
  
  searchControl = new FormControl('');
  addEditForm!: FormGroup;

  ngOnInit(): void {
    this.initForm();
    this.loadTasks();
    this.loadProjects();
    this.loadStaff();

    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      switchMap(value => {
        this.filters.update(f => ({ ...f, search: value }));
        return of(value);
      })
    ).subscribe(() => this.loadTasks());
  }

  initForm(): void {
    this.addEditForm = this.fb.group({
      projectId: [null as number | null, Validators.required],
      assignedTo: [null as number | null, Validators.required],
      taskTitle: ['', Validators.required],
      taskType: ['Editing', Validators.required],
      instructions: [''],
      deadline: [''],
      priority: ['normal', Validators.required],
      notes: ['']
    });
  }

  loadTasks(): void {
    this.isLoading.set(true);
    this.taskService.getTasks(this.filters()).subscribe({
      next: (data: any) => {
        const list = data?.Data || data?.data || (Array.isArray(data) ? data : []);
        this.tasks.set(list);
        this.isLoading.set(false);
      },
      error: (err: any) => {
        this.error.set(err.message || 'Error loading tasks');
        this.isLoading.set(false);
      }
    });
  }

  loadProjects(): void {
    this.projectService.getProjects().subscribe({
      next: (data: any) => {
        const list = data?.Data || data?.data || (Array.isArray(data) ? data : []);
        this.projectsList.set(list);
      }
    });
  }

  loadStaff(): void {
    this.staffService.getStaffList().subscribe({
      next: (data: any) => {
        const list = data?.Data || data?.data || (Array.isArray(data) ? data : []);
        this.staffList.set(list);
      }
    });
  }

  openDetail(task: any): void {
    this.selectedTask.set(task);
  }

  closeDetail(): void {
    this.selectedTask.set(null);
  }

  toggleStatus(task: any): void {
    const currentStatus = (task.status || task.Status || '').toLowerCase();
    const id = task.id || task.Id;
    let nextStatus: string = 'in_progress';
    
    if (currentStatus === 'assigned') nextStatus = 'accepted';
    else if (currentStatus === 'accepted') nextStatus = 'in_progress';
    else if (currentStatus === 'in_progress') nextStatus = 'completed';
    else if (currentStatus === 'completed') nextStatus = 'assigned';
    
    this.taskService.updateStatus(id, nextStatus).subscribe({
      next: () => {
        if (task.status !== undefined) task.status = nextStatus;
        if (task.Status !== undefined) task.Status = nextStatus;
      },
      error: (err: any) => console.error(err)
    });
  }

  deleteTask(id: any): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(id).subscribe({
        next: () => this.loadTasks(),
        error: (err: any) => console.error(err)
      });
    }
  }

  submitAddEdit(): void {
    if (this.addEditForm.valid) {
      const val = this.addEditForm.value;
      const taskData = {
        ProjectId: Number(val.projectId),
        AssignedTo: Number(val.assignedTo),
        TaskTitle: val.taskTitle,
        TaskType: val.taskType,
        Instructions: val.instructions || '',
        Deadline: val.deadline ? new Date(val.deadline).toISOString() : null,
        Priority: val.priority || 'normal',
        Notes: val.notes || ''
      };

      this.taskService.createTask(taskData).subscribe({
        next: () => {
          this.showAddModal.set(false);
          this.addEditForm.reset({
            priority: 'normal',
            taskType: 'Editing'
          });
          this.loadTasks();
        },
        error: (err: any) => {
          this.error.set(err.message || 'Error creating task');
        }
      });
    } else {
      this.addEditForm.markAllAsTouched();
    }
  }
}
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { TaskService } from '../../core/services/task.service';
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
  private auth = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  tasks = signal<any[]>([]);
  filters = signal<any>({});
  selectedTask = signal<any>(null);
  isLoading = signal(true);
  showAddModal = signal(false);
  error = signal('');

  role = this.auth.role;
  isOwnerOrHead = computed(() => ['owner','head'].includes(this.role()));
  
  searchControl = new FormControl('');
  addEditForm: FormGroup;

  constructor() {
    this.addEditForm = this.fb.group({
      title: [''],
      description: [''],
      projectId: [''],
      assigneeId: [''],
      priority: [''],
      dueDate: [''],
      status: ['']
    });
  }

  ngOnInit(): void {
    this.loadTasks();
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      switchMap(value => {
        this.filters.update(f => ({ ...f, search: value }));
        return of(value);
      })
    ).subscribe(() => this.loadTasks());
  }

  loadTasks(): void {
    this.isLoading.set(true);
    this.taskService.getTasks(this.filters()).subscribe({
      next: (data) => {
        this.tasks.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set(err.message || 'Error loading tasks');
        this.isLoading.set(false);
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
    let nextStatus: 'todo' | 'in-progress' | 'review' | 'completed' = 'in-progress';
    if (task.status === 'todo') nextStatus = 'in-progress';
    else if (task.status === 'in-progress') nextStatus = 'review';
    else if (task.status === 'review') nextStatus = 'completed';
    else if (task.status === 'completed') nextStatus = 'todo';
    
    this.taskService.updateStatus(task.id, nextStatus).subscribe(() => {
      task.status = nextStatus;
    });
  }

  deleteTask(id: string): void {
    this.taskService.deleteTask(id).subscribe(() => this.loadTasks());
  }

  submitAddEdit(): void {
    if (this.addEditForm.valid) {
      const taskData = this.addEditForm.value;
      // For now assuming creation, if update is needed we can add updateTask to service
      this.taskService.createTask(taskData).subscribe({
        next: () => {
          this.showAddModal.set(false);
          this.loadTasks();
        },
        error: (err) => {
          this.error.set(err.message || 'Error creating task');
        }
      });
    }
  }
}

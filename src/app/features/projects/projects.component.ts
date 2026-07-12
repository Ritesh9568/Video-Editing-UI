// File Path: src/app/features/projects/projects.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProjectService } from '../../core/services/project.service';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss']
})
export class ProjectsComponent implements OnInit {
  private projectService = inject(ProjectService);

  projects = signal<any[]>([]);
  viewMode = signal('card');
  isLoading = signal(true);
  error = signal('');

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.isLoading.set(true);
    this.projectService.getProjects().subscribe({
      next: (data: any) => {
        // Extract array from the paginated envelope safely
        const list = data?.Data || data?.data || (Array.isArray(data) ? data : []);
        this.projects.set(list);
        this.isLoading.set(false);
      },
      error: (err: any) => {
        this.error.set(err.message || 'Error loading projects');
        this.isLoading.set(false);
      }
    });
  }

  toggleView(): void {
    this.viewMode.set(this.viewMode() === 'card' ? 'list' : 'card');
  }
}
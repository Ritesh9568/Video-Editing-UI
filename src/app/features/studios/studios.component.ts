// FILE: src/app/features/studios/studios.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StudioService } from '../../core/services/studio.service';

@Component({
  selector: 'app-studios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './studios.component.html',
  styleUrls: ['./studios.component.scss']
})
export class StudiosComponent implements OnInit {
  private studioService = inject(StudioService);
  private fb = inject(FormBuilder);

  studios = signal<any[]>([]);
  showModal = signal(false);
  selectedStudio = signal<any>(null);
  studioForm!: FormGroup;

  ngOnInit(): void {
    this.initForm();
    this.loadStudios();
  }

  initForm(): void {
    this.studioForm = this.fb.group({
      name: ['', Validators.required],
      headNote: ['']
    });
  }

  loadStudios(): void {
    this.studioService.getStudios().subscribe({
      next: (data: any) => {
        const list = data?.Data || data?.data || (Array.isArray(data) ? data : []);
        this.studios.set(list);
      },
      error: (err) => console.error(err)
    });
  }

  editStudio(studio: any): void {
    this.selectedStudio.set(studio);
    this.studioForm.patchValue({
      name: studio.name || studio.Name,
      headNote: studio.headNote || studio.HeadNote || ''
    });
    this.showModal.set(true);
  }

  deleteStudio(id: any): void {
    if (confirm('Are you sure you want to delete this studio?')) {
      this.studioService.deleteStudio(id.toString()).subscribe({
        next: () => this.loadStudios(),
        error: (err) => console.error(err)
      });
    }
  }

  submit(): void {
    if (this.studioForm.valid) {
      const val = this.studioForm.value;
      const payload = {
        name: val.name,
        headNote: val.headNote || ''
      };

      const selected = this.selectedStudio();
      if (selected) {
        const id = selected.id || selected.Id;
        this.studioService.updateStudio(id.toString(), payload).subscribe({
          next: () => {
            this.showModal.set(false);
            this.selectedStudio.set(null);
            this.studioForm.reset();
            this.loadStudios();
          },
          error: (err) => console.error(err)
        });
      } else {
        this.studioService.createStudio(payload).subscribe({
          next: () => {
            this.showModal.set(false);
            this.studioForm.reset();
            this.loadStudios();
          },
          error: (err) => console.error(err)
        });
      }
    }
  }
}
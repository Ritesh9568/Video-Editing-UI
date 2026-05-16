import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-studios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './studios.component.html',
  styleUrls: ['./studios.component.scss']
})
export class StudiosComponent {
  studios = signal<any[]>([
    { id: 1, name: 'Main Studio', location: 'NYC', capacity: 10, status: 'Available' }
  ]);
  showModal = signal(false);
  confirmDelete = signal<any>(null);
  selectedStudio = signal<any>(null);

  studioForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.studioForm = this.fb.group({
      name: [''],
      location: [''],
      capacity: [''],
      status: ['Available']
    });
  }
}

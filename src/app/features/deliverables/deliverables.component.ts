import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { forkJoin } from 'rxjs';
import { DeliverableService } from '../../core/services/deliverable.service';

@Component({
  selector: 'app-deliverables',
  standalone: true,
  imports: [CommonModule, DragDropModule],
  templateUrl: './deliverables.component.html',
  styleUrls: ['./deliverables.component.scss']
})
export class DeliverablesComponent implements OnInit {
  columns = signal(['Draft', 'In Review', 'Approved', 'Delivered']);

  deliverables = signal<any[]>([]);

  private deliverableService = inject(DeliverableService);

  deliverablesByColumn = computed(() => {
    const grouped: any = {};
    this.columns().forEach(c => grouped[c] = []);
    this.deliverables().forEach(d => {
      if (grouped[d.status]) {
        grouped[d.status].push(d);
      }
    });
    return grouped;
  });

  ngOnInit(): void {
    this.loadDeliverables();
  }

  loadDeliverables(): void {
    const statuses = this.columns();
    const calls = statuses.map(s => this.deliverableService.getDeliverablesByStatus(s));
    if (calls.length === 0) {
      this.deliverables.set([]);
      return;
    }
    forkJoin(calls).subscribe({
      next: (resArrays: any[]) => this.deliverables.set(resArrays.flat()),
      error: (err: any) => {
        console.error('Failed to load deliverables', err);
        this.deliverables.set([]);
      }
    });
  }

  onDrop(event: CdkDragDrop<any[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );
      // Here you would also call a service to update the status in the backend
    }
  }
}

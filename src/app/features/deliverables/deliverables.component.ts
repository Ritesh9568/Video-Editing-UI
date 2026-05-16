import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-deliverables',
  standalone: true,
  imports: [CommonModule, DragDropModule],
  templateUrl: './deliverables.component.html',
  styleUrls: ['./deliverables.component.scss']
})
export class DeliverablesComponent {
  columns = signal(['Draft', 'In Review', 'Approved', 'Delivered']);
  
  deliverables = signal<any[]>([
    { id: 1, title: 'Promo Video', status: 'Draft', project: 'Alpha', type: 'mp4', assignee: 'Alice', dueDate: '2026-06-01' },
    { id: 2, title: 'Social Clips', status: 'In Review', project: 'Beta', type: 'zip', assignee: 'Bob', dueDate: '2026-06-05' }
  ]);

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

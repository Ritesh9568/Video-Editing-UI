import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-worklogs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './worklogs.component.html',
  styleUrls: ['./worklogs.component.scss']
})
export class WorklogsComponent {
  logs = signal<any[]>([
    { id: 1, date: '2026-05-15', user: 'Bob Jones', project: 'Wedding Video', hours: 4.5, type: 'Shooting' },
    { id: 2, date: '2026-05-14', user: 'Alice Smith', project: 'Promo Edit', hours: 6, type: 'Editing' }
  ]);
  showForm = signal(false);
}

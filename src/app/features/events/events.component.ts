import { Component, computed, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

interface VideoEvent {
  id: string;
  title: string;
}

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.scss']
})
export class EventsComponent {
  private auth = inject(AuthService);
  
  role = this.auth.role;
  isOwnerOrHead = computed(() => ['owner', 'head'].includes(this.role()));
  
  viewMode = signal('calendar');
  currentMonth = signal(new Date());
  events = signal<any[]>([]);

  calendarDays = computed(() => {
    const days = [];
    const d = this.currentMonth();
    const year = d.getFullYear();
    const month = d.getMonth();
    
    // Simple calendar logic
    for (let i = 1; i <= 31; i++) {
      days.push({
        date: i,
        currentMonth: true,
        events: [] as VideoEvent[]
      });
    }
    return days;
  });

  prevMonth() {
    const d = new Date(this.currentMonth());
    d.setMonth(d.getMonth() - 1);
    this.currentMonth.set(d);
  }

  nextMonth() {
    const d = new Date(this.currentMonth());
    d.setMonth(d.getMonth() + 1);
    this.currentMonth.set(d);
  }
}

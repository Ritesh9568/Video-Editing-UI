import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { filter, map } from 'rxjs';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterOutlet, RouterLinkActive],
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.scss']
})
export class ShellComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);

  role = this.auth.role;
  user = this.auth.user;
  isSidebarCollapsed = signal(false);
  currentRoute = signal('Dashboard');

  navItems = [
    { label: 'Dashboard', route: '/dashboard', icon: 'ti-smart-home', allowedRoles: ['owner', 'head', 'editor', 'shooter'] },
    { label: 'Customers', route: '/customers', icon: 'ti-users', allowedRoles: ['owner', 'head'] },
    { label: 'Projects', route: '/projects', icon: 'ti-folder', allowedRoles: ['owner', 'head', 'editor'] },
    { label: 'Tasks', route: '/tasks', icon: 'ti-checkbox', allowedRoles: ['owner', 'head', 'editor', 'shooter'] },
    { label: 'Deliverables', route: '/deliverables', icon: 'ti-file-check', allowedRoles: ['owner', 'head', 'editor'] },
    { label: 'Studios', route: '/studios', icon: 'ti-building', allowedRoles: ['owner'] },
    { label: 'Staff', route: '/staff', icon: 'ti-id-badge', allowedRoles: ['owner'] },
    { label: 'Events', route: '/events', icon: 'ti-calendar-event', allowedRoles: ['owner', 'head', 'editor', 'shooter'] },
    { label: 'Work logs', route: '/worklogs', icon: 'ti-clock', allowedRoles: ['owner', 'head', 'editor', 'shooter'] },
    { label: 'Reports', route: '/reports', icon: 'ti-chart-bar', allowedRoles: ['owner', 'head'] }
  ];

  ngOnInit(): void {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(event => (event as NavigationEnd).urlAfterRedirects)
    ).subscribe(url => {
      const activeItem = this.navItems.find(item => url.includes(item.route));
      this.currentRoute.set(activeItem ? activeItem.label : 'Dashboard');
    });
  }

  isVisible(item: any): boolean {
    return item.allowedRoles.includes(this.role());
  }

  getInitials(): string {
    const name = this.user()?.name || '';
    return name.substring(0, 2).toUpperCase();
  }

  getRoleBadgeColor(): string {
    switch (this.role()) {
      case 'owner': return '#e63946';
      case 'head': return '#f4a261';
      case 'editor': return '#2a9d8f';
      case 'shooter': return '#457b9d';
      default: return '#8888a0';
    }
  }

  logout(): void {
    this.auth.logout();
  }

  toggleSidebar(): void {
    this.isSidebarCollapsed.set(!this.isSidebarCollapsed());
  }
}

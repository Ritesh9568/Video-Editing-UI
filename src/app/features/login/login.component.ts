import { Component, OnInit, AfterViewInit, OnDestroy, ViewChild, ElementRef, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('bgCanvas') bgCanvasRef!: ElementRef<HTMLCanvasElement>;
  
  form: FormGroup;
  loading = signal(false);
  error = signal('');
  showPwd = signal(false);
  shaking = signal(false);
  usernameActive = false;
  pwdActive = false;
  
  private timecodeTimer: any;
  private canvasFrame: number = 0;
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  tc = { h: 1, m: 2, s: 45, f: 0 };
  timecodeDisplay = '01:02:45:00';

  constructor() {
    this.form = this.fb.group({
      username: ['', Validators.required],
      passwords: ['', Validators.required]
    });

    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }
  }

  ngOnInit(): void {
    this.startTimecode();
    // Use setTimeout to ensure DOM is ready before trying to get elements
    setTimeout(() => this.generateWaveforms(), 0);
  }

  ngAfterViewInit(): void {
    this.startBgCanvas();
  }

  ngOnDestroy(): void {
    clearInterval(this.timecodeTimer);
    cancelAnimationFrame(this.canvasFrame);
  }

  startTimecode(): void {
    this.timecodeTimer = setInterval(() => {
      this.tc.f++;
      if (this.tc.f >= 24) { this.tc.f = 0; this.tc.s++; }
      if (this.tc.s >= 60) { this.tc.s = 0; this.tc.m++; }
      if (this.tc.m >= 60) { this.tc.m = 0; this.tc.h++; }
      
      const pad = (n: number) => n.toString().padStart(2, '0');
      this.timecodeDisplay = `${pad(this.tc.h)}:${pad(this.tc.m)}:${pad(this.tc.s)}:${pad(this.tc.f)}`;
      
      const el = document.getElementById('timecode');
      if (el) el.innerText = this.timecodeDisplay;
    }, 1000 / 24);
  }

  generateWaveforms(): void {
    const ids = ['waveformTop', 'waveformMid', 'waveformBot'];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        let path = 'M 0 10 ';
        for (let i = 0; i < 100; i++) {
          path += `L ${i * 10} ${Math.random() * 20} `;
        }
        el.innerHTML = `<svg width="1000" height="20"><path d="${path}" stroke="var(--accent)" stroke-width="1" fill="none"/></svg>`;
      }
    });
  }

  startBgCanvas(): void {
    if (!this.bgCanvasRef) return;
    const canvas = this.bgCanvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: any[] = [];
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 3 + 1,
        vx: (Math.random() - 0.5) * 0.5,
        vy: -(Math.random() * 1 + 0.5),
        alpha: Math.random() * 0.5 + 0.1
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        ctx.fillStyle = `rgba(230, 57, 70, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < 0) {
          p.y = canvas.height;
          p.x = Math.random() * canvas.width;
        }
      });
      this.canvasFrame = requestAnimationFrame(draw);
    };
    draw();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.shaking.set(true);
      setTimeout(() => this.shaking.set(false), 600);
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Login failed');
        this.loading.set(false);
      }
    });
  }
}

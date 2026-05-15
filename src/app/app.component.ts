import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
  styles: [`
    :host {
      display: block;
      height: 100vh;
      overflow: hidden;
      background: #f8f9fa;
    }
  `]
})
export class AppComponent {}
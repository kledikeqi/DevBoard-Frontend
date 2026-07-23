import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';
import { provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { Component } from '@angular/core';

@Component({ template: '' })
class DummyComponent {}

describe('authGuard', () => {
  it('should allow access when authenticated', () => {
    const authSpy = {
      isAuthenticated: new BehaviorSubject<boolean>(true),
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'test', canActivate: [authGuard], component: DummyComponent }]),
        { provide: AuthService, useValue: authSpy },
      ],
    });

    const result = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));
    expect(result).toBeTruthy();
  });

  it('should deny access when not authenticated', () => {
    const routerSpy = { navigate: vi.fn() };
    const authSpy = {
      isAuthenticated: new BehaviorSubject<boolean>(false),
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'test', canActivate: [authGuard], component: DummyComponent }]),
        { provide: AuthService, useValue: authSpy },
        { provide: Router, useValue: routerSpy },
      ],
    });

    const result = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));
    expect(result).toBeFalsy();
  });
});

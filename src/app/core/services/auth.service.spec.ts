import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { provideRouter, Router } from '@angular/router';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'auth/login', component: {} as any },
          { path: 'dashboard', component: {} as any },
        ]),
      ],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start unauthenticated when no token', () => {
    expect(service.isAuthenticated.value).toBeFalsy();
    expect(service.currentUser()).toBeNull();
  });

  it('should login and save session', () => {
    const mockResponse = {
      token: 'test-jwt-token',
      user: { id: '1', email: 'test@test.com', firstName: 'John', lastName: 'Doe' },
    };

    service.login({ email: 'test@test.com', password: 'password' }).subscribe((res) => {
      expect(res.token).toBe('test-jwt-token');
      expect(res.user.firstName).toBe('John');
    });

    const req = httpMock.expectOne('http://localhost:8080/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);

    expect(service.isAuthenticated.value).toBeTruthy();
    expect(service.getToken()).toBe('test-jwt-token');
    expect(service.currentUser()?.firstName).toBe('John');
  });

  it('should register and save session', () => {
    const mockResponse = {
      token: 'test-token',
      user: { id: '2', email: 'new@test.com', firstName: 'Jane', lastName: 'Smith' },
    };

    service.register({ email: 'new@test.com', password: 'pass123', firstName: 'Jane', lastName: 'Smith' }).subscribe((res) => {
      expect(res.user.firstName).toBe('Jane');
    });

    const req = httpMock.expectOne('http://localhost:8080/api/auth/register');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);
  });

  it('should logout and clear session', () => {
    localStorage.setItem('devboard_token', 'token');
    localStorage.setItem('devboard_user', JSON.stringify({ id: '1' }));

    service.logout();

    expect(service.getToken()).toBeFalsy();
    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated.value).toBeFalsy();
  });

  it('should save and retrieve token', () => {
    service.saveToken('my-token');
    expect(service.getToken()).toBe('my-token');
  });

  it('should persist session in localStorage', () => {
    const mockResponse = {
      token: 'persist-token',
      user: { id: '1', email: 'a@b.com', firstName: 'A', lastName: 'B' },
    };

    service.login({ email: 'a@b.com', password: 'pass' }).subscribe();
    httpMock.expectOne('http://localhost:8080/api/auth/login').flush(mockResponse);

    expect(localStorage.getItem('devboard_token')).toBe('persist-token');
    expect(JSON.parse(localStorage.getItem('devboard_user')!).firstName).toBe('A');
  });
});

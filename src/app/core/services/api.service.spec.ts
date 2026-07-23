import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApiService } from './api.service';

describe('ApiService', () => {
  let service: ApiService;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://localhost:8080/api';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ApiService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should make GET request with params', () => {
    service.get('/tasks', { projectId: '123', status: 'TODO' }).subscribe((res) => {
      expect(res).toEqual([]);
    });

    const req = httpMock.expectOne(`${baseUrl}/tasks?projectId=123&status=TODO`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('should make GET request without params', () => {
    service.get('/projects').subscribe();

    const req = httpMock.expectOne(`${baseUrl}/projects`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('should make POST request', () => {
    const body = { name: 'Test' };
    service.post('/projects', body).subscribe((res) => {
      expect(res).toEqual({ id: '1', name: 'Test' });
    });

    const req = httpMock.expectOne(`${baseUrl}/projects`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(body);
    req.flush({ id: '1', name: 'Test' });
  });

  it('should make PUT request', () => {
    service.put('/projects/1', { name: 'Updated' }).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/projects/1`);
    expect(req.request.method).toBe('PUT');
    req.flush({});
  });

  it('should make PATCH request', () => {
    service.patch('/tasks/1/move', { newStatus: 'DONE' }).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/tasks/1/move`);
    expect(req.request.method).toBe('PATCH');
    req.flush({});
  });

  it('should make DELETE request', () => {
    service.delete('/tasks/1').subscribe();

    const req = httpMock.expectOne(`${baseUrl}/tasks/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });

  it('should skip null/undefined params', () => {
    service.get('/tasks', { projectId: '123', status: undefined, assigneeId: null }).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/tasks?projectId=123`);
    req.flush([]);
  });
});

import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TaskService } from './task.service';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://localhost:8080/api';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TaskService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch all tasks', () => {
    const mockTasks = [
      { id: '1', title: 'Task 1', status: 'TODO', priority: 'HIGH' },
      { id: '2', title: 'Task 2', status: 'DONE', priority: 'LOW' },
    ];

    service.getAll().subscribe((tasks) => {
      expect(tasks.length).toBe(2);
      expect(tasks[0].title).toBe('Task 1');
    });

    const req = httpMock.expectOne(`${baseUrl}/tasks`);
    req.flush(mockTasks);
  });

  it('should fetch tasks with filters', () => {
    service.getAll({ projectId: 'p1', status: 'IN_PROGRESS' }).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/tasks?projectId=p1&status=IN_PROGRESS`);
    req.flush([]);
  });

  it('should fetch task by ID', () => {
    service.getById('123').subscribe((task) => {
      expect(task.id).toBe('123');
    });

    const req = httpMock.expectOne(`${baseUrl}/tasks/123`);
    req.flush({ id: '123', title: 'Task' });
  });

  it('should create a task', () => {
    const request = { title: 'New Task', status: 'TODO' as const, priority: 'MEDIUM' as const };

    service.create('project1', request).subscribe((task) => {
      expect(task.title).toBe('New Task');
    });

    const req = httpMock.expectOne(`${baseUrl}/tasks?projectId=project1`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush({ id: '1', title: 'New Task' });
  });

  it('should update a task', () => {
    service.update('1', { title: 'Updated' }).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/tasks/1`);
    expect(req.request.method).toBe('PUT');
    req.flush({});
  });

  it('should move a task', () => {
    service.move('1', { newStatus: 'DONE' }).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/tasks/1/move`);
    expect(req.request.method).toBe('PATCH');
    req.flush({});
  });

  it('should assign a task', () => {
    service.assign('task1', 'user1').subscribe();

    const req = httpMock.expectOne(`${baseUrl}/tasks/task1/assign?assigneeId=user1`);
    expect(req.request.method).toBe('PATCH');
    req.flush({});
  });

  it('should delete a task', () => {
    service.delete('1').subscribe();

    const req = httpMock.expectOne(`${baseUrl}/tasks/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });
});

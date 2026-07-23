import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProjectService } from './project.service';

describe('ProjectService', () => {
  let service: ProjectService;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://localhost:8080/api';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProjectService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProjectService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch all projects', () => {
    const mockProjects = [{ id: '1', name: 'Project 1', key: 'P1' }];

    service.getAll().subscribe((projects) => {
      expect(projects.length).toBe(1);
    });

    const req = httpMock.expectOne(`${baseUrl}/projects`);
    req.flush(mockProjects);
  });

  it('should fetch projects by teamId', () => {
    service.getAll('team1').subscribe();

    const req = httpMock.expectOne(`${baseUrl}/projects?teamId=team1`);
    req.flush([]);
  });

  it('should fetch project by ID', () => {
    service.getById('1').subscribe((project) => {
      expect(project.id).toBe('1');
    });

    const req = httpMock.expectOne(`${baseUrl}/projects/1`);
    req.flush({ id: '1', name: 'Test' });
  });

  it('should create a project', () => {
    service.create('team1', { name: 'New', key: 'NEW' }).subscribe((project) => {
      expect(project.name).toBe('New');
    });

    const req = httpMock.expectOne(`${baseUrl}/projects?teamId=team1`);
    expect(req.request.method).toBe('POST');
    req.flush({ id: '1', name: 'New' });
  });

  it('should update a project', () => {
    service.update('1', { name: 'Updated' }).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/projects/1`);
    expect(req.request.method).toBe('PUT');
    req.flush({});
  });

  it('should delete a project', () => {
    service.delete('1').subscribe();

    const req = httpMock.expectOne(`${baseUrl}/projects/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });
});

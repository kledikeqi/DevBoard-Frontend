import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CommentService } from './comment.service';

describe('CommentService', () => {
  let service: CommentService;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://localhost:8080/api';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CommentService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CommentService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch comments for a task', () => {
    service.getForTask('task1').subscribe((comments) => {
      expect(comments.length).toBe(2);
    });

    const req = httpMock.expectOne(`${baseUrl}/tasks/task1/comments`);
    req.flush([{ id: '1' }, { id: '2' }]);
  });

  it('should create a comment', () => {
    service.create('task1', { content: 'Nice work!' }).subscribe((comment) => {
      expect(comment.content).toBe('Nice work!');
    });

    const req = httpMock.expectOne(`${baseUrl}/tasks/task1/comments`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ content: 'Nice work!' });
    req.flush({ id: '1', content: 'Nice work!' });
  });

  it('should delete a comment', () => {
    service.delete('comment1').subscribe();

    const req = httpMock.expectOne(`${baseUrl}/comments/comment1`);
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });
});

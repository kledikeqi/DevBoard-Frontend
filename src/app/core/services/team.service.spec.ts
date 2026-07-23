import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TeamService } from './team.service';

describe('TeamService', () => {
  let service: TeamService;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://localhost:8080/api';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TeamService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TeamService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch all teams', () => {
    service.getAll().subscribe((teams) => {
      expect(teams.length).toBe(2);
    });

    const req = httpMock.expectOne(`${baseUrl}/teams`);
    req.flush([{ id: '1' }, { id: '2' }]);
  });

  it('should fetch team by ID', () => {
    service.getById('1').subscribe((team) => {
      expect(team.id).toBe('1');
    });

    const req = httpMock.expectOne(`${baseUrl}/teams/1`);
    req.flush({ id: '1', name: 'Team A' });
  });

  it('should create a team', () => {
    service.create({ name: 'New Team', description: 'A team' }).subscribe((team) => {
      expect(team.name).toBe('New Team');
    });

    const req = httpMock.expectOne(`${baseUrl}/teams`);
    expect(req.request.method).toBe('POST');
    req.flush({ id: '1', name: 'New Team' });
  });

  it('should update a team', () => {
    service.update('1', { name: 'Updated' }).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/teams/1`);
    expect(req.request.method).toBe('PUT');
    req.flush({});
  });

  it('should delete a team', () => {
    service.delete('1').subscribe();

    const req = httpMock.expectOne(`${baseUrl}/teams/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });

  it('should add a team member', () => {
    service.addMember('team1', 'user1', 'MEMBER').subscribe();

    const req = httpMock.expectOne(`${baseUrl}/teams/team1/members`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ userId: 'user1', role: 'MEMBER' });
    req.flush({});
  });

  it('should remove a team member', () => {
    service.removeMember('team1', 'user1').subscribe();

    const req = httpMock.expectOne(`${baseUrl}/teams/team1/members/user1`);
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });

  it('should fetch team members', () => {
    service.getMembers('team1').subscribe((members) => {
      expect(members.length).toBe(1);
    });

    const req = httpMock.expectOne(`${baseUrl}/teams/team1/members`);
    req.flush([{ userId: 'user1' }]);
  });
});

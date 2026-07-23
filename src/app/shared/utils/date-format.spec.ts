import { TimeAgoPipe, RelativeDatePipe } from './date-format';

describe('TimeAgoPipe', () => {
  let pipe: TimeAgoPipe;

  beforeEach(() => {
    pipe = new TimeAgoPipe();
  });

  it('should create', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return empty for null/undefined', () => {
    expect(pipe.transform(null as any)).toBe('');
    expect(pipe.transform(undefined as any)).toBe('');
  });

  it('should return "just now" for recent timestamps', () => {
    const now = new Date().toISOString();
    expect(pipe.transform(now)).toBe('just now');
  });

  it('should return minutes ago', () => {
    const date = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    expect(pipe.transform(date)).toBe('5m ago');
  });

  it('should return hours ago', () => {
    const date = new Date(Date.now() - 3 * 3600 * 1000).toISOString();
    expect(pipe.transform(date)).toBe('3h ago');
  });

  it('should return days ago', () => {
    const date = new Date(Date.now() - 2 * 86400 * 1000).toISOString();
    expect(pipe.transform(date)).toBe('2d ago');
  });

  it('should return weeks ago', () => {
    const date = new Date(Date.now() - 15 * 86400 * 1000).toISOString();
    expect(pipe.transform(date)).toBe('2w ago');
  });
});

describe('RelativeDatePipe', () => {
  let pipe: RelativeDatePipe;

  beforeEach(() => {
    pipe = new RelativeDatePipe();
  });

  it('should return empty for null/undefined', () => {
    expect(pipe.transform(null as any)).toBe('');
  });

  it('should return "Today" for today', () => {
    expect(pipe.transform(new Date().toISOString())).toBe('Today');
  });

  it('should return "Yesterday"', () => {
    const date = new Date(Date.now() - 86400 * 1000).toISOString();
    expect(pipe.transform(date)).toBe('Yesterday');
  });
});

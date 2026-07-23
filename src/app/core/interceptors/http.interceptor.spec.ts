import { httpInterceptor } from './http.interceptor';

describe('httpInterceptor', () => {
  it('should be defined', () => {
    expect(httpInterceptor).toBeDefined();
  });

  it('should be a function', () => {
    expect(typeof httpInterceptor).toBe('function');
  });
});

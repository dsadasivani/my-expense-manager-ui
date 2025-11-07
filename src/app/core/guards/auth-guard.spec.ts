import { TestBed } from '@angular/core/testing';
import { Router, UrlTree, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { authGuard } from './auth-guard';

class MockRouter {
  parseUrl(url: string) {
    return {} as UrlTree;
  }
}
class MockAuth {
  isAuthenticated = false;
}

describe('authGuard', () => {
  it('redirects when not authenticated', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useClass: MockRouter },
        { provide: MockAuth, useClass: MockAuth },
      ],
    });
    // Provide via environment injector hack:
    (globalThis as any).ɵɵinject = (token: any) => TestBed.inject(token);
    (globalThis as any).AuthService = MockAuth as any;

    const res = authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);
    expect(typeof res).not.toBe('boolean'); // UrlTree-like
  });
});

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ExpenseService } from './expense';
import { environment } from '../../../environments/environment';

describe('ExpenseService', () => {
  let svc: ExpenseService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    svc = TestBed.inject(ExpenseService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list() sends paging/sort/search params', () => {
    svc.list(1, 20, 'food', 'amount,asc').subscribe();
    const req = http.expectOne((r) => r.url === `${environment.apiBaseUrl}/expenses`);
    expect(req.request.params.get('page')).toBe('1');
    expect(req.request.params.get('size')).toBe('20');
    expect(req.request.params.get('search')).toBe('food');
    expect(req.request.params.get('sort')).toBe('amount,asc');
    req.flush({ data: [], total: 0 });
  });
});

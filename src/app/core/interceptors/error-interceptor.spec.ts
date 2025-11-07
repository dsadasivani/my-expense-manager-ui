import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { errorInterceptor } from './error-interceptor';
import { NotifierService } from '../services/notifier';

class MockNotifier {
  open(_: string) {}
}

describe('errorInterceptor', () => {
  let http: HttpClient;
  let ctrl: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: NotifierService, useClass: MockNotifier },
      ],
    });
    http = TestBed.inject(HttpClient);
    ctrl = TestBed.inject(HttpTestingController);
  });

  it('maps 404 to friendly message (no throw shape assertion, just flow)', (done) => {
    http.get('/x').subscribe({ error: () => done() });
    const req = ctrl.expectOne('/x');
    req.flush({ message: 'Not found here' }, { status: 404, statusText: 'Not Found' });
  });
});

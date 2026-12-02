import { TestBed } from '@angular/core/testing';
import { TelemtryService } from './telemtry.service';

describe('TelemtryService', () => {
  let service: TelemtryService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TelemtryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

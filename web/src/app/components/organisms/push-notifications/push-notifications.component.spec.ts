import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY } from 'rxjs';

import { PushNotificationsComponent } from './push-notifications.component';
import { NotificationService } from '../../../services/notification.service';

describe('PushNotificationsComponent', () => {
  let component: PushNotificationsComponent;
  let fixture: ComponentFixture<PushNotificationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PushNotificationsComponent],
      providers: [
        {
          provide: NotificationService,
          useValue: {
            notices$: EMPTY,
            restore: async () => false,
            enable: async () => 'enabled'
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PushNotificationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

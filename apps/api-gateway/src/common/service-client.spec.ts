import { TimeoutError } from 'rxjs';
import { toHttpException } from './service-client.js';

describe('toHttpException', () => {
  it('keeps the status and message a service sent', () => {
    const error = toHttpException({
      statusCode: 409,
      message: 'Bu e-posta adresiyle zaten bir hesap var.',
    });
    expect(error.getStatus()).toBe(409);
    expect(error.message).toBe('Bu e-posta adresiyle zaten bir hesap var.');
  });

  it('maps a timeout to 504', () => {
    expect(toHttpException(new TimeoutError()).getStatus()).toBe(504);
  });

  it('maps anything else (e.g. no NATS responders) to 503', () => {
    expect(toHttpException(new Error('503')).getStatus()).toBe(503);
  });
});

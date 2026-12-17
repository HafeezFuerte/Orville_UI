import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse
} from '@angular/common/http';

import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(private toastr: ToastrService) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          this.toastr.error(
            'Your session has expired or you are not authorized. Please login again.',
            'Unauthorized'
          );
        } else if (!request.url.includes('/assets/i18n/')) {
          const message = this.extractErrorMessage(error);
          const title = error.status ? `API Error (${error.status})` : 'API Error';
          this.toastr.error(message, title);
        }

        return throwError(() => error);
      })
    );
  }

  private extractErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'Unable to connect to the server. Please check your network connection.';
    }

    const body = error.error;
    if (body && typeof body === 'object') {
      if (body.errors && typeof body.errors === 'object') {
        const details = Object.entries(body.errors)
          .flatMap(([field, msgs]) => {
            const list = Array.isArray(msgs) ? msgs : [msgs];
            return list
              .filter((m) => typeof m === 'string' && m.trim().length > 0)
              .map((m) => (field ? `${field}: ${m}` : m));
          });
        if (details.length > 0) {
          return details.join(' ');
        }
      }

      if (
        typeof body.objResult === 'string' &&
        body.objResult.trim() &&
        (!body.message || String(body.message).startsWith('LBL_'))
      ) {
        return body.objResult;
      }

      if (typeof body.message === 'string' && body.message.trim()) {
        return body.message;
      }
      if (typeof body.title === 'string' && body.title.trim()) {
        return body.title;
      }
    }

    if (typeof body === 'string' && body.trim()) {
      return body;
    }

    return error.message || error.statusText || 'An unexpected API error occurred.';
  }
}
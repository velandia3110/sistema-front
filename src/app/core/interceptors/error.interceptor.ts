import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ApiService } from '../services/api';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError(err => {
      const msg = err.error?.mensaje || err.message || 'Error inesperado';
      console.error('[HTTP Error]', msg);
      return throwError(() => err);
    })
  );
};
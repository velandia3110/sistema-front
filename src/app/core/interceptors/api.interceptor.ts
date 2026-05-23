import { HttpInterceptorFn } from '@angular/common/http';

const API_URL = 'http://localhost:3000/api';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const url = req.url.startsWith('http') ? req.url : `${API_URL}${req.url}`;
  return next(req.clone({ url }));
};
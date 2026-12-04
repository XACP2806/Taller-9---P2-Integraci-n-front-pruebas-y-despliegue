import { inject } from '@angular/core';
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth-service';
import { API_URL } from '../api.config';
export const authInterceptor:HttpInterceptorFn=(req,next)=>{
 const auth=inject(AuthService);const token=auth.token();const propia=req.url.startsWith(API_URL+'/');
 const peticion=token&&propia?req.clone({setHeaders:{Authorization:'Bearer '+token}}):req;
 return next(peticion).pipe(catchError((error:HttpErrorResponse)=>{if(propia&&error.status===401&&token)auth.logout();return throwError(()=>error)}));
};
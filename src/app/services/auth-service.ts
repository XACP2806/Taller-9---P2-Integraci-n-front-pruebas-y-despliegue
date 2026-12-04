import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, switchMap } from 'rxjs';
import { API_URL } from '../api.config';
@Injectable({providedIn:'root'})
export class AuthService {
 private http=inject(HttpClient); private router=inject(Router);
 readonly token=signal<string|null>(localStorage.getItem('token'));
 readonly autenticado=computed(()=>this.token()!==null);
 login(email:string,password:string){return this.http.post<{access_token:string}>(API_URL+'/auth/login',{email,password}).pipe(tap(r=>{localStorage.setItem('token',r.access_token);this.token.set(r.access_token)}));}
 registrar(nombre:string,email:string,password:string){return this.http.post(API_URL+'/auth/registro',{nombre,email,password}).pipe(switchMap(()=>this.login(email,password)));}
 logout(){localStorage.removeItem('token');this.token.set(null);void this.router.navigate(['/login']);}
}
import { Galeria } from './pages/galeria/galeria';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AuthService } from './services/auth-service';
import { FotosService } from './services/fotos-service';
import { authInterceptor } from './core/auth-interceptor';
import { authGuard } from './core/auth-guard';
import { API_URL } from './api.config';
describe('Integración de autenticación',()=>{
 beforeEach(()=>{const storage=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v),removeItem:(k:string)=>storage.delete(k),clear:()=>storage.clear()});TestBed.configureTestingModule({providers:[provideRouter([]),provideHttpClient(withInterceptors([authInterceptor])),provideHttpClientTesting()]});});
 afterEach(()=>{TestBed.inject(HttpTestingController).verify();localStorage.clear();});
 it('guarda token del login y lo adjunta a fotos',()=>{
 const auth=TestBed.inject(AuthService),http=TestBed.inject(HttpTestingController);
 auth.login('ana@example.com','Secreta123').subscribe();
 http.expectOne(API_URL+'/auth/login').flush({access_token:'prueba'});
 expect(localStorage.getItem('token')).toBe('prueba');
 TestBed.inject(FotosService).listar().subscribe();
 const req=http.expectOne(API_URL+'/fotos');expect(req.request.headers.get('Authorization')).toBe('Bearer prueba');req.flush({data:[],total:0,page:1,limit:12});
 });
 it('redirige sin sesión y permite pasar con sesión',()=>{
 const guard=()=>TestBed.runInInjectionContext(()=>authGuard({} as never,{} as never));
 expect(TestBed.inject(Router).serializeUrl(guard() as any)).toBe('/login');
 TestBed.inject(AuthService).token.set('prueba');expect(guard()).toBe(true);
 });
 it('un 403 conserva la sesión',()=>{
 const auth=TestBed.inject(AuthService);auth.token.set('prueba');
 TestBed.inject(FotosService).eliminar(999).subscribe({error:e=>expect(e.status).toBe(403)});
 TestBed.inject(HttpTestingController).expectOne(API_URL+'/fotos/999').flush({message:'Sin permiso'},{status:403,statusText:'Forbidden'});
 expect(auth.autenticado()).toBe(true);
 });

 it('registra y luego inicia sesión automáticamente',()=>{
 const auth=TestBed.inject(AuthService),http=TestBed.inject(HttpTestingController);
 auth.registrar('Ana','nueva@example.com','Secreta123').subscribe();
 const registro=http.expectOne(API_URL+'/auth/registro');expect(registro.request.method).toBe('POST');registro.flush({id:99});
 const login=http.expectOne(API_URL+'/auth/login');expect(login.request.body.email).toBe('nueva@example.com');login.flush({access_token:'nuevo-token'});
 expect(auth.token()).toBe('nuevo-token');
 });
 it('edita mediante PATCH',()=>{
 TestBed.inject(FotosService).actualizarCalificacion(25,4.5).subscribe();
 const req=TestBed.inject(HttpTestingController).expectOne(API_URL+'/fotos/25');expect(req.request.method).toBe('PATCH');expect(req.request.body).toEqual({calificacion:4.5});req.flush({id:25,calificacion:4.5});
 });
 it('pagina conservando búsqueda y reinicia al buscar',()=>{
 const g=TestBed.runInInjectionContext(()=>new Galeria()),http=TestBed.inject(HttpTestingController);
 g.busqueda.set('playa');g.buscar();let req=http.expectOne(r=>r.url===API_URL+'/fotos');expect(req.request.params.get('q')).toBe('playa');expect(req.request.params.get('page')).toBe('1');req.flush({data:[],total:25,page:1,limit:12});
 g.cambiarPagina(1);req=http.expectOne(r=>r.url===API_URL+'/fotos');expect(req.request.params.get('page')).toBe('2');expect(req.request.params.get('q')).toBe('playa');req.flush({data:[],total:25,page:2,limit:12});
 expect(g.page()).toBe(2);g.busqueda.set('otra');g.buscar();req=http.expectOne(r=>r.url===API_URL+'/fotos');expect(req.request.params.get('page')).toBe('1');req.flush({data:[],total:0,page:1,limit:12});expect(g.paginas()).toBe(1);
 });
});
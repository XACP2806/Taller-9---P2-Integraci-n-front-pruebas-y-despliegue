import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth-service';
@Component({selector:'app-registro',imports:[FormsModule,RouterLink],templateUrl:'./registro.html'})
export class Registro {
 private auth=inject(AuthService);private router=inject(Router);
 nombre=signal('');email=signal('');password=signal('');errores=signal<string[]>([]);ocupado=signal(false);
 registrar(){if(this.ocupado())return;this.errores.set([]);this.ocupado.set(true);
 this.auth.registrar(this.nombre().trim(),this.email().trim(),this.password()).pipe(finalize(()=>this.ocupado.set(false))).subscribe({next:()=>this.router.navigate(['/']),error:e=>{const m=e.error?.message;this.errores.set(e.status===409?['Este correo ya está registrado. Puedes iniciar sesión.']:Array.isArray(m)?m:[typeof m==='string'?m:'No se pudo completar el registro o el inicio de sesión. Si ya se creó tu cuenta, usa Ingresar.']);}});}
}
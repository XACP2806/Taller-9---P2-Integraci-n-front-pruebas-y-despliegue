import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { API_URL } from '../api.config';
import { Foto, Pagina, NuevaFoto } from '../models/foto';
@Injectable({providedIn:'root'})
export class FotosService {
 private http=inject(HttpClient); private url=API_URL+'/fotos';
 listar(filtro:{q?:string;min?:number;page?:number;limit?:number}={}){let params=new HttpParams();for(const [k,v] of Object.entries(filtro)){if(v!==undefined&&v!=='')params=params.set(k,v)}return this.http.get<Pagina<Foto>>(this.url,{params});}
 crear(foto:NuevaFoto){return this.http.post<Foto>(this.url,foto);}
 actualizarCalificacion(id:number,calificacion:number){return this.http.patch<Foto>(this.url+'/'+id,{calificacion});}
 eliminar(id:number){return this.http.delete<void>(this.url+'/'+id);}
}
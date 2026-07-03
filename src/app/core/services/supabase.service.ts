import { Injectable, signal } from '@angular/core';
import { createClient, Session, SupabaseClient, User } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';
import { Profile } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  private supabase: SupabaseClient;
  
  // Sinais de estado (Angular v22)
  public session = signal<Session | null>(null);
  public user = signal<User | null>(null);
  public profile = signal<Profile | null>(null);

  constructor() {
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey);
    
    // Atualiza a sessão ativa
    this.supabase.auth.getSession().then(({ data: { session } }) => {
      this.updateSession(session);
    });

    // Escuta mudanças de auth
    this.supabase.auth.onAuthStateChange((_event, session) => {
      this.updateSession(session);
    });
  }

  get client(): SupabaseClient {
    return this.supabase;
  }

  private async updateSession(session: Session | null) {
    this.session.set(session);
    this.user.set(session?.user ?? null);
    
    if (session?.user) {
      await this.loadProfile(session.user.id);
    } else {
      this.profile.set(null);
    }
  }

  private async loadProfile(userId: string) {
    const { data, error } = await this.supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
      
    if (data && !error) {
      this.profile.set(data as Profile);
    }
  }

  // Upload de Imagem de Capa
  async uploadCapa(file: File): Promise<string | null> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${this.user()?.id}/${fileName}`;

    const { error } = await this.supabase.storage
      .from('capas')
      .upload(filePath, file);

    if (error) {
      console.error('Erro no upload', error);
      return null;
    }
    
    const { data } = this.supabase.storage.from('capas').getPublicUrl(filePath);
    return data.publicUrl;
  }
}

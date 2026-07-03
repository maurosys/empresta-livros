import { Injectable, signal, inject } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Livro } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class LivroService {
  private supabaseService = inject(SupabaseService);
  
  // Estado local centralizado
  public livros = signal<Livro[]>([]);

  // Carrega livros (se ownerId for null, traz todos disponíveis)
  async carregarLivros(ownerId?: string) {
    let query = this.supabaseService.client
      .from('livros')
      .select('*, owner:profiles(*)');

    if (ownerId) {
      query = query.eq('owner_id', ownerId);
    } else {
      query = query.eq('status', 'Disponível');
    }

    const { data, error } = await query;
    
    if (error) {
      console.error('Erro ao carregar livros:', error);
      return;
    }

    this.livros.set(data as Livro[]);
  }

  async cadastrarLivro(livro: Omit<Livro, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await this.supabaseService.client
      .from('livros')
      .insert([livro])
      .select()
      .single();

    if (error) throw error;
    
    // Atualiza estado local de forma otimista/reativa
    this.livros.update(livros => [data as Livro, ...livros]);
    return data;
  }

  async atualizarStatus(livroId: string, status: string) {
    const { error } = await this.supabaseService.client
      .from('livros')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', livroId);

    if (error) throw error;
    
    // Atualiza estado
    this.livros.update(livros => 
      livros.map(l => l.id === livroId ? { ...l, status: status as any } : l)
    );
  }
}

import { Injectable, signal, inject, computed } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Emprestimo, StatusEmprestimo } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class EmprestimoService {
  private supabase = inject(SupabaseService).client;
  private userId = inject(SupabaseService).user;
  
  public emprestimos = signal<Emprestimo[]>([]);
  public solicitacoesRecebidas = signal<Emprestimo[]>([]);

  // Computed signal para alertas (prazo < 3 dias)
  public alertasVencimento = computed(() => {
    const hoje = new Date();
    hoje.setHours(0,0,0,0);
    
    return this.emprestimos().filter(e => {
      if (e.status !== 'Emprestado' || !e.data_prevista_devolucao) return false;
      const previsao = new Date(e.data_prevista_devolucao);
      const diffTime = previsao.getTime() - hoje.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays >= 0 && diffDays <= 3;
    });
  });

  async carregarMeusEmprestimos() {
    const uid = this.userId()?.id;
    if (!uid) return;

    const { data, error } = await this.supabase
      .from('emprestimos')
      .select('*, livro:livros(*), proprietario:profiles!emprestimos_proprietario_id_fkey(*)')
      .eq('leitor_id', uid)
      .order('created_at', { ascending: false });

    if (!error) this.emprestimos.set(data as Emprestimo[]);
  }

  async carregarSolicitacoesRecebidas() {
    const uid = this.userId()?.id;
    if (!uid) return;

    const { data, error } = await this.supabase
      .from('emprestimos')
      .select('*, livro:livros(*), leitor:profiles!emprestimos_leitor_id_fkey(*)')
      .eq('proprietario_id', uid)
      .order('created_at', { ascending: false });

    if (!error) this.solicitacoesRecebidas.set(data as Emprestimo[]);
  }

  async solicitarEmprestimo(livroId: string, proprietarioId: string, notas: string) {
    const uid = this.userId()?.id;
    if (!uid) throw new Error("Usuário não autenticado");

    const novo: Partial<Emprestimo> = {
      livro_id: livroId,
      leitor_id: uid,
      proprietario_id: proprietarioId,
      status: 'Solicitado',
      notas_negociacao: notas
    };

    const { data, error } = await this.supabase
      .from('emprestimos')
      .insert([novo])
      .select()
      .single();

    if (error) throw error;
    
    // Atualiza status do livro
    await this.supabase.from('livros').update({ status: 'Indisponível' }).eq('id', livroId);
    
    this.emprestimos.update(e => [data as Emprestimo, ...e]);
    return data;
  }

  async aprovarEmprestimo(id: string, dataPrevista: string) {
    const { data, error } = await this.supabase
      .from('emprestimos')
      .update({ status: 'Emprestado', data_prevista_devolucao: dataPrevista })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    // Atualiza status do livro para Emprestado
    if (data) {
       await this.supabase.from('livros').update({ status: 'Emprestado' }).eq('id', data.livro_id);
    }
    
    this.solicitacoesRecebidas.update(lista => 
      lista.map(item => item.id === id ? (data as Emprestimo) : item)
    );
  }

  async devolverLivro(id: string, livroId: string) {
    const { data, error } = await this.supabase
      .from('emprestimos')
      .update({ status: 'Devolvido', data_devolucao_real: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    
    // Livro volta a ficar disponível
    await this.supabase.from('livros').update({ status: 'Disponível' }).eq('id', livroId);

    this.solicitacoesRecebidas.update(lista => 
      lista.map(item => item.id === id ? (data as Emprestimo) : item)
    );
  }
}

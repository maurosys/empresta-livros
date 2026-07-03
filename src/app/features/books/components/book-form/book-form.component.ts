import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { ButtonModule } from 'primeng/button';
import { FileUpload } from 'primeng/fileupload';
import { FloatLabel } from 'primeng/floatlabel';
import { LivroService } from '../../../../core/services/livro.service';
import { SupabaseService } from '../../../../core/services/supabase.service';

@Component({
  selector: 'app-book-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputText, Textarea, ButtonModule, FileUpload, FloatLabel],
  templateUrl: './book-form.component.html'
})
export class BookFormComponent {
  private fb = inject(FormBuilder);
  private livroService = inject(LivroService);
  private supabaseService = inject(SupabaseService);

  public loading = signal(false);
  private selectedFile: File | null = null;

  public form = this.fb.group({
    titulo: ['', Validators.required],
    autor: ['', Validators.required],
    ano_publicacao: [null as number | null],
    edicao: [''],
    descricao: ['']
  });

  onFileSelect(event: any) {
    this.selectedFile = event.files[0];
  }

  async onSubmit() {
    if (this.form.invalid) return;
    
    this.loading.set(true);
    try {
      let capa_url = '';
      if (this.selectedFile) {
        capa_url = await this.supabaseService.uploadCapa(this.selectedFile) || '';
      }

      const uid = this.supabaseService.user()?.id;
      if (!uid) throw new Error('User not logged in');

      const livro = {
        owner_id: uid,
        titulo: this.form.value.titulo!,
        autor: this.form.value.autor!,
        ano_publicacao: this.form.value.ano_publicacao || undefined,
        edicao: this.form.value.edicao || undefined,
        descricao: this.form.value.descricao || undefined,
        capa_url: capa_url || undefined,
        status: 'Disponível' as const
      };

      await this.livroService.cadastrarLivro(livro);
      this.form.reset();
      this.selectedFile = null;
      // Tratar feedback ao usuário aqui
    } catch (e) {
      console.error(e);
    } finally {
      this.loading.set(false);
    }
  }
}

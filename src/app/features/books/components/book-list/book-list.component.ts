import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataViewModule } from 'primeng/dataview';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { LivroService } from '../../../../core/services/livro.service';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, DataViewModule, TagModule, ButtonModule],
  templateUrl: './book-list.component.html'
})
export class BookListComponent implements OnInit {
  private livroService = inject(LivroService);
  public livros = this.livroService.livros;

  ngOnInit() {
    this.livroService.carregarLivros(); // Carrega os disponíveis
  }

  getSeverity(status: string) {
    switch (status) {
      case 'Disponível': return 'success';
      case 'Emprestado': return 'warning';
      case 'Indisponível': return 'danger';
      default: return 'info';
    }
  }
}

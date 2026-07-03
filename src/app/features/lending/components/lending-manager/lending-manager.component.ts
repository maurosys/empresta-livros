import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from 'primeng/tabs';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { EmprestimoService } from '../../../../core/services/emprestimo.service';
import { Emprestimo } from '../../../../core/models/models';

@Component({
  selector: 'app-lending-manager',
  standalone: true,
  imports: [CommonModule, Tabs, TabList, Tab, TabPanels, TabPanel, TableModule, TagModule, ButtonModule],
  templateUrl: './lending-manager.component.html'
})
export class LendingManagerComponent implements OnInit {
  private emprestimoService = inject(EmprestimoService);
  
  public solicitacoes = this.emprestimoService.solicitacoesRecebidas;
  public meusEmprestimos = this.emprestimoService.emprestimos;
  public alertas = this.emprestimoService.alertasVencimento;

  ngOnInit() {
    this.emprestimoService.carregarMeusEmprestimos();
    this.emprestimoService.carregarSolicitacoesRecebidas();
  }

  ehUrgente(emp: Emprestimo): boolean {
    return this.alertas().some(a => a.id === emp.id);
  }

  getSeverity(status: string) {
    switch (status) {
      case 'Devolvido': return 'success';
      case 'Emprestado': return 'info';
      case 'Solicitado': return 'warning';
      default: return 'danger';
    }
  }

  aprovar(id: string) {
    // Para simplificar, estamos adicionando 15 dias automáticos
    const prev = new Date();
    prev.setDate(prev.getDate() + 15);
    this.emprestimoService.aprovarEmprestimo(id, prev.toISOString().split('T')[0]);
  }

  devolver(id: string, livroId: string) {
    this.emprestimoService.devolverLivro(id, livroId);
  }
}

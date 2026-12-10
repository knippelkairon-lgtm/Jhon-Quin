export type Servico = { id: string; nome: string; preco: number; duracao: string };
export const servicos: Servico[] = [
  { id: "s1", nome: "Corte, barba no vapor de ozônio e outros", preco: 190, duracao: "1h30" },
  { id: "s2", nome: "Corte degradê + barba no vapor de ozônio", preco: 100, duracao: "30 a 45 min" },
  { id: "s3", nome: "Corte social + barba no vapor de ozônio", preco: 100, duracao: "30 min" },
  { id: "s4", nome: "Corte social + barba simples", preco: 80, duracao: "30 min" },
  { id: "s5", nome: "Corte de máquina e barba no vapor de ozônio", preco: 80, duracao: "30 min" },
  { id: "s6", nome: "Corte social", preco: 50, duracao: "30 min" },
  { id: "s7", nome: "Degradê", preco: 50, duracao: "30 min" },
  { id: "s8", nome: "Barba express", preco: 25, duracao: "20 min" },
  { id: "s9", nome: "Barba simples", preco: 35, duracao: "30 min" },
  { id: "s10", nome: "Barba no vapor de ozônio", preco: 50, duracao: "30 min" },
  { id: "s11", nome: "Pacote básico (1 corte e 4 barbas no vapor)", preco: 225, duracao: "1h" },
  { id: "s12", nome: "Pacote Premium (2 cortes e 4 barbas no vapor)", preco: 270, duracao: "1h" },
  { id: "s13", nome: "Pacote VIP (4 cortes e 4 barbas no vapor)", preco: 360, duracao: "1h" },
];
export const diasSemana = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
export const horarios = ["08:30", "09:15", "10:00", "13:45", "16:00", "17:30", "19:00"];

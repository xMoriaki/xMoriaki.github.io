// Em 21 de outubro (dia de De Volta para o Futuro: a chegada em 21/10/2015; vale a data de quem visita) o DeLorean passa no lugar do Snoopy. Para ver em outro dia: ?delorean no endereço
const hoje = new Date(); // os meses contam a partir do 0: outubro é 9
export const delorean = /[?&]delorean\b/.test(location.search) || hoje.getMonth() === 9 && hoje.getDate() === 21;

const meses = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

/**
 * Retorna o rótulo do mês e ano em português (ex: "Maio de 2026")
 * @param {Date} data 
 * @returns {string}
 */
export function obterRotuloDoMes(data) {
  if (!data) return "";
  const indiceMes = data.getMonth();
  const ano = data.getFullYear();
  return `${meses[indiceMes]} de ${ano}`;
}

/**
 * Retorna um array de objetos Date representando cada dia do mês e ano fornecidos
 * @param {number} ano 
 * @param {number} mes (indexado em 0, 0 = Janeiro)
 * @returns {Date[]}
 */
export function obterDiasNoMes(ano, mes) {
  const dias = [];
  const data = new Date(ano, mes, 1);
  while (data.getMonth() === mes) {
    dias.push(new Date(data));
    data.setDate(data.getDate() + 1);
  }
  return dias;
}

/**
 * Formata um objeto Date para uma chave 'AAAA-MM-DD' para fins de indexação
 * @param {Date} data 
 * @returns {string}
 */
export function formatarDataParaChave(data) {
  if (!data) return "";
  const anoNum = data.getFullYear();
  const mesNum = String(data.getMonth() + 1).padStart(2, '0');
  const diaNum = String(data.getDate()).padStart(2, '0');
  return `${anoNum}-${mesNum}-${diaNum}`;
}

/**
 * Formata a chave 'AAAA-MM-DD' para o formato de exibição na tela 'DD/MM/AAAA'
 * @param {string} textoData 
 * @returns {string}
 */
export function formatarDataParaExibicao(textoData) {
  if (!textoData) return "";
  const partes = textoData.split("-");
  if (partes.length !== 3) return textoData;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

/**
 * Verifica se duas datas correspondem ao mesmo dia civil
 * @param {Date} d1 
 * @param {Date} d2 
 * @returns {boolean}
 */
export function ehMesmoDia(d1, d2) {
  if (!d1 || !d2) return false;
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

/**
 * Verifica se uma data representa a data local de hoje
 * @param {Date} data 
 * @returns {boolean}
 */
export function ehHoje(data) {
  const hoje = new Date();
  return ehMesmoDia(data, hoje);
}

/**
 * Adiciona um compromisso ao array em memória e retorna uma nova lista ordenada.
 * @param {Array} compromissos 
 * @param {string} chaveData 
 * @param {string} horario 
 * @param {string} descricao 
 * @returns {Array}
 */
export function adicionarCompromisso(compromissos, chaveData, horario, descricao) {
  const novoCompromisso = {
    id: String(Date.now() + Math.random()),
    date: chaveData,
    time: horario || "00:00",
    description: descricao || "Sem descrição"
  };
  const listaAtualizada = [...compromissos, novoCompromisso];
  // Ordena cronologicamente por horário
  return listaAtualizada.sort((a, b) => a.time.localeCompare(b.time));
}

/**
 * Filtra os compromissos em memória para uma determinada chave de data
 * @param {Array} compromissos 
 * @param {string} chaveData 
 * @returns {Array}
 */
export function obterCompromissosDaData(compromissos, chaveData) {
  if (!compromissos || !chaveData) return [];
  return compromissos.filter(comp => comp.date === chaveData);
}

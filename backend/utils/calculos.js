// Funções de cálculo para o sistema
const calculos = {
  // Calcular depreciação
  calcularDepreciacao(valorCompra, dataAquisicao, vidaUtilAnos) {
    const agora = new Date();
    const dataAq = new Date(dataAquisicao);
    const mesesUso = (agora.getFullYear() - dataAq.getFullYear()) * 12 + (agora.getMonth() - dataAq.getMonth());
    const anosUso = mesesUso / 12;
    
    if (vidaUtilAnos > 0) {
      const depreciacaoAnual = valorCompra / vidaUtilAnos;
      return Math.min(anosUso * depreciacaoAnual, valorCompra);
    }
    
    return 0;
  },

  // Calcular multa de atraso
  calcularMultaAtraso(valorEquipamento, dataFimPrev, dataFimReal) {
    const dataPrev = new Date(dataFimPrev);
    const dataReal = new Date(dataFimReal);
    
    if (dataReal <= dataPrev) return 0;
    
    const diasAtraso = Math.ceil((dataReal - dataPrev) / (1000 * 60 * 60 * 24));
    const multaPorDia = valorEquipamento * 0.05; // 5% por dia
    return diasAtraso * multaPorDia;
  },

  // Calcular data de substituição recomendada
  calcularDataSubstituicao(dataAquisicao, vidaUtilAnos) {
    const dataAq = new Date(dataAquisicao);
    dataAq.setFullYear(dataAq.getFullYear() + vidaUtilAnos);
    return dataAq;
  },

  // Calcular custo total de manutenção
  calcularCustoTotalManutencao(custosBase, pecas = []) {
    let custoPecas = 0;
    if (pecas.length > 0) {
      custoPecas = pecas.reduce((total, peca) => {
        return total + (peca.quantidade * peca.custo_unitario);
      }, 0);
    }
    
    return custosBase + custoPecas;
  },

  // Calcular idade do equipamento
  calcularIdadeEquipamento(dataAquisicao) {
    const dataAq = new Date(dataAquisicao);
    const agora = new Date();
    const diferencaMs = agora - dataAq;
    const anos = diferencaMs / (1000 * 60 * 60 * 24 * 365.25);
    return Math.floor(anos * 10) / 10; // Retorna com 1 casa decimal
  }
};

module.exports = calculos;
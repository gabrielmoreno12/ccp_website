/**
 * Alíquotas do simulador — edite somente este arquivo.
 * Valores de estimativa para o protótipo, não são cálculo oficial.
 */
const SIMULADOR_TAXAS = {
    cbs2027: 0.104,
    ibs2027: 0.001,
    pisCofinsPresumido: 0.0365,
    pisCofinsReal: 0.0925,
    reducaoSaudeEducacao: 0.6,
    reducaoProfissoesRegulamentadas: 0.3,
    dasEstimado: {
        servicos: 0.06,
        comercio: 0.04,
        industria: 0.045,
        saude_educacao: 0.06,
        profissoes: 0.06
    },
    parcelaDasSubstituida: {
        servicos: 0.45,
        comercio: 0.55,
        industria: 0.55,
        saude_educacao: 0.45,
        profissoes: 0.45
    }
};

window.SIMULADOR_TAXAS = SIMULADOR_TAXAS;

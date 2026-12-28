/**
 * Alíquotas do simulador.
 * Valores de estimativa para o protótipo, não são cálculo oficial.
 *
 * Partilha de PIS/Cofins: percentual do DAS, não da receita.
 * Fonte das tabelas: LC 123/2006, Anexos I a V.
 */
const SIMULADOR_TAXAS = {
    cbs2027: 0.104,
    ibs2027: 0.001,
    pisCofinsPresumido: 0.0365,
    pisCofinsReal: 0.0925,
    reducaoSaudeEducacao: 0.6,
    reducaoProfissoesRegulamentadas: 0.3,
    limiteSimples: 4800000,
    faixasRbt12: [180000, 360000, 720000, 1800000, 3600000, 4800000],
    anexos: {
        I: {
            nome: "Anexo I",
            atividade: "comércio",
            faixas: [
                { nominal: 0.04, deduzir: 0, pisCofins: 0.1550 },
                { nominal: 0.073, deduzir: 5940, pisCofins: 0.1550 },
                { nominal: 0.095, deduzir: 13860, pisCofins: 0.1550 },
                { nominal: 0.107, deduzir: 22500, pisCofins: 0.1550 },
                { nominal: 0.143, deduzir: 87300, pisCofins: 0.1550 },
                { nominal: 0.19, deduzir: 378000, pisCofins: 0.3440 }
            ]
        },
        II: {
            nome: "Anexo II",
            atividade: "indústria",
            faixas: [
                { nominal: 0.045, deduzir: 0, pisCofins: 0.1400 },
                { nominal: 0.078, deduzir: 5940, pisCofins: 0.1400 },
                { nominal: 0.10, deduzir: 13860, pisCofins: 0.1400 },
                { nominal: 0.112, deduzir: 22500, pisCofins: 0.1400 },
                { nominal: 0.147, deduzir: 85500, pisCofins: 0.1400 },
                { nominal: 0.30, deduzir: 720000, pisCofins: 0.2550 }
            ]
        },
        III: {
            nome: "Anexo III",
            atividade: "serviços",
            faixas: [
                { nominal: 0.06, deduzir: 0, pisCofins: 0.1560 },
                { nominal: 0.112, deduzir: 9360, pisCofins: 0.1710 },
                { nominal: 0.135, deduzir: 17640, pisCofins: 0.1660 },
                { nominal: 0.16, deduzir: 35640, pisCofins: 0.1660 },
                { nominal: 0.21, deduzir: 125640, pisCofins: 0.1560 },
                { nominal: 0.33, deduzir: 648000, pisCofins: 0.1950 }
            ]
        },
        IV: {
            nome: "Anexo IV",
            atividade: "serviços com CPP fora do DAS",
            faixas: [
                { nominal: 0.045, deduzir: 0, pisCofins: 0.2150 },
                { nominal: 0.09, deduzir: 8100, pisCofins: 0.2500 },
                { nominal: 0.102, deduzir: 12420, pisCofins: 0.2400 },
                { nominal: 0.14, deduzir: 39780, pisCofins: 0.2300 },
                { nominal: 0.22, deduzir: 183780, pisCofins: 0.2200 },
                { nominal: 0.33, deduzir: 828000, pisCofins: 0.2500 }
            ]
        },
        V: {
            nome: "Anexo V",
            atividade: "profissões regulamentadas",
            faixas: [
                { nominal: 0.155, deduzir: 0, pisCofins: 0.1715 },
                { nominal: 0.18, deduzir: 4500, pisCofins: 0.1715 },
                { nominal: 0.195, deduzir: 9900, pisCofins: 0.1815 },
                { nominal: 0.205, deduzir: 17100, pisCofins: 0.1915 },
                { nominal: 0.23, deduzir: 62100, pisCofins: 0.1715 },
                { nominal: 0.305, deduzir: 540000, pisCofins: 0.2000 }
            ]
        }
    },
    anexoPorAtividade: {
        comercio: "I",
        industria: "II",
        servicos: "III",
        saude_educacao: "III",
        profissoes: "V"
    }
};

window.SIMULADOR_TAXAS = SIMULADOR_TAXAS;

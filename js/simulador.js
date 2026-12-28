(function () {
    const form = document.getElementById("simulador-form");
    const result = document.getElementById("simulador-resultado");
    const cta = document.getElementById("simulador-whatsapp");
    if (!form || !result || !window.SIMULADOR_TAXAS) {
        return;
    }

    const taxas = window.SIMULADOR_TAXAS;
    const labels = {
        regime: {
            simples: "Simples Nacional",
            presumido: "Lucro Presumido",
            real: "Lucro Real"
        },
        atividade: {
            servicos: "Serviços",
            comercio: "Comércio",
            industria: "Indústria",
            saude_educacao: "Saúde ou educação",
            profissoes: "Profissões regulamentadas"
        },
        vendas: {
            consumidor: "Consumidor final",
            empresas: "Outras empresas",
            ambos: "Consumidor final e outras empresas"
        }
    };

    function money(value) {
        return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    function pct(value) {
        return (value * 100).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + "%";
    }

    function parseMoney(raw) {
        const cleaned = String(raw || "").replace(/\s/g, "").replace(/\./g, "").replace(",", ".");
        const value = Number(cleaned);
        return Number.isFinite(value) ? value : NaN;
    }

    function reducao(atividade) {
        if (atividade === "saude_educacao") return taxas.reducaoSaudeEducacao;
        if (atividade === "profissoes") return taxas.reducaoProfissoesRegulamentadas;
        return 0;
    }

    function aliquotaNova(atividade) {
        return (taxas.cbs2027 + taxas.ibs2027) * (1 - reducao(atividade));
    }

    function readForm() {
        const data = new FormData(form);
        return {
            regime: data.get("regime"),
            atividade: data.get("atividade"),
            faturamento: parseMoney(data.get("faturamento")),
            gastos: parseMoney(data.get("gastos")),
            vendas: data.get("vendas")
        };
    }

    function attentionPoints(input) {
        const points = ["Revisar preços praticados diante da nova carga estimada."];
        if (input.vendas === "empresas" || input.vendas === "ambos") {
            points.push("Revisar contratos com outras empresas, porque o crédito do cliente muda o efeito da venda.");
        } else {
            points.push("Revisar a formação de preço nas vendas ao consumidor final.");
        }
        if (input.regime === "simples") {
            points.push("Avaliar com a CCP a opção do Simples híbrido na janela de março de 2027.");
        } else if (input.gastos > 0) {
            points.push("Conferir quais compras e fornecedores geram crédito de CBS e IBS.");
        } else {
            points.push("Mapear compras que possam gerar crédito antes da cobrança de CBS e IBS.");
        }
        return points.slice(0, 3);
    }

    function calculate(input) {
        const aliq = aliquotaNova(input.atividade);
        const debitoNovo = input.faturamento * aliq;
        const creditoNovo = Math.min(input.gastos, input.faturamento) * aliq;
        const liquidoNovo = Math.max(0, debitoNovo - creditoNovo);

        if (input.regime === "simples") {
            const das = input.faturamento * taxas.dasEstimado[input.atividade];
            const parcela = taxas.parcelaDasSubstituida[input.atividade];
            const hibrido = das * (1 - parcela) + liquidoNovo;
            return {
                tipo: "simples",
                aliquotaNova: aliq,
                dasDentro: das,
                hibrido: hibrido,
                liquidoNovo: liquidoNovo,
                diferenca: hibrido - das
            };
        }

        let hoje;
        if (input.regime === "presumido") {
            hoje = input.faturamento * taxas.pisCofinsPresumido;
        } else {
            const debitoHoje = input.faturamento * taxas.pisCofinsReal;
            const creditoHoje = Math.min(input.gastos, input.faturamento) * taxas.pisCofinsReal;
            hoje = Math.max(0, debitoHoje - creditoHoje);
        }

        return {
            tipo: "geral",
            aliquotaNova: aliq,
            hoje: hoje,
            novo: liquidoNovo,
            diferenca: liquidoNovo - hoje
        };
    }

    function render(input, calc) {
        const points = attentionPoints(input).map(function (item) {
            return "<li>" + item + "</li>";
        }).join("");

        let comparison = "";
        if (calc.tipo === "simples") {
            const destaque = (input.vendas === "empresas" || input.vendas === "ambos")
                ? "<p class=\"sim-highlight\">Nas vendas para outras empresas, o Simples híbrido permite destacar crédito de CBS e IBS ao cliente. Dentro do DAS, esse crédito fica limitado.</p>"
                : "<p class=\"sim-highlight\">Nas vendas ao consumidor final, o ponto principal é o valor estimado pago pela empresa, dentro ou fora do DAS.</p>";
            comparison =
                "<div class=\"sim-compare\">" +
                    "<article class=\"card\"><p class=\"dept-name\">Dentro do DAS</p><h3>" + money(calc.dasDentro) + "</h3><p>Estimativa mensal mantendo CBS e IBS no DAS.</p></article>" +
                    "<article class=\"card\"><p class=\"dept-name\">Simples híbrido</p><h3>" + money(calc.hibrido) + "</h3><p>Estimativa mensal com CBS e IBS recolhidos por fora, líquidos de crédito.</p></article>" +
                "</div>" +
                destaque +
                "<p class=\"sim-meta\">A próxima janela de opção é março de 2027, com efeito no segundo semestre. Alíquota estimada de CBS + IBS neste perfil: " + pct(calc.aliquotaNova) + ".</p>";
        } else {
            comparison =
                "<div class=\"sim-compare\">" +
                    "<article class=\"card\"><p class=\"dept-name\">Hoje</p><h3>" + money(calc.hoje) + "</h3><p>Estimativa mensal de PIS e Cofins, líquida de créditos quando o regime permite.</p></article>" +
                    "<article class=\"card\"><p class=\"dept-name\">2027</p><h3>" + money(calc.novo) + "</h3><p>Estimativa mensal de CBS e IBS, líquida de créditos sobre compras.</p></article>" +
                "</div>" +
                "<p class=\"sim-meta\">A cobrança de CBS e IBS começa em 1º de março de 2027. Alíquota estimada neste perfil: " + pct(calc.aliquotaNova) + ".</p>";
        }

        result.hidden = false;
        result.innerHTML =
            "<div class=\"section-header\">" +
                "<p class=\"eyebrow\">Resultado estimado</p>" +
                "<h2 class=\"section-title\">A CCP pode analisar este cenário</h2>" +
            "</div>" +
            comparison +
            "<ul class=\"sim-points\">" + points + "</ul>" +
            "<p class=\"sim-note\">Esta é uma estimativa para conversa inicial e não substitui a análise da CCP.</p>";

        const message = [
            "Olá, CCP. Quero analisar meu caso na reforma tributária.",
            "Regime atual: " + labels.regime[input.regime],
            "Atividade: " + labels.atividade[input.atividade],
            "Faturamento mensal: " + money(input.faturamento),
            "Gastos com crédito: " + money(input.gastos),
            "Vendas para: " + labels.vendas[input.vendas],
            calc.tipo === "simples"
                ? "Estimativa dentro do DAS: " + money(calc.dasDentro) + ". Estimativa no híbrido: " + money(calc.hibrido) + "."
                : "Estimativa hoje (PIS/Cofins): " + money(calc.hoje) + ". Estimativa 2027 (CBS/IBS): " + money(calc.novo) + "."
        ].join("\n");

        const base = (window.CCP_CONFIG && window.CCP_CONFIG.contato.whatsapp.url) || "https://wa.me/554891941981";
        cta.href = base + "?text=" + encodeURIComponent(message);
        cta.hidden = false;
    }

    function update() {
        const input = readForm();
        if (!input.regime || !input.atividade || !input.vendas || !(input.faturamento > 0) || !(input.gastos >= 0)) {
            result.hidden = true;
            cta.hidden = true;
            return;
        }
        render(input, calculate(input));
    }

    form.addEventListener("input", update);
    form.addEventListener("change", update);
    update();
})();

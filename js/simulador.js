(function () {
    const form = document.getElementById("simulador-form");
    const result = document.getElementById("simulador-resultado");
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

    function aliquotaPadrao() {
        return taxas.cbs2027 + taxas.ibs2027;
    }

    function aliquotaNova(atividade) {
        return aliquotaPadrao() * (1 - reducao(atividade));
    }

    function faixaSimples(rbt12) {
        const limites = taxas.faixasRbt12;
        for (let i = 0; i < limites.length; i += 1) {
            if (rbt12 <= limites[i]) {
                return i;
            }
        }
        return limites.length - 1;
    }

    function dasEfetivo(atividade, faturamento) {
        const rbt12 = faturamento * 12;
        const anexoId = taxas.anexoPorAtividade[atividade];
        const anexo = taxas.anexos[anexoId];
        const indice = faixaSimples(rbt12);
        const faixa = anexo.faixas[indice];
        const aliquotaEfetiva = rbt12 > 0
            ? Math.max(0, (rbt12 * faixa.nominal - faixa.deduzir) / rbt12)
            : 0;
        return {
            anexo: anexo,
            anexoId: anexoId,
            faixa: indice + 1,
            rbt12: rbt12,
            aliquotaEfetiva: aliquotaEfetiva,
            pisCofins: faixa.pisCofins,
            das: faturamento * aliquotaEfetiva,
            acimaDoLimite: rbt12 > taxas.limiteSimples
        };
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
        const creditoNovo = input.gastos * aliquotaPadrao();
        const liquidoNovo = Math.max(0, debitoNovo - creditoNovo);

        if (input.regime === "simples") {
            const simples = dasEfetivo(input.atividade, input.faturamento);
            const dasRestante = simples.das * (1 - simples.pisCofins);
            const hibrido = dasRestante + liquidoNovo;
            return {
                tipo: "simples",
                aliquotaNova: aliq,
                aliquotaCredito: aliquotaPadrao(),
                simples: simples,
                dasDentro: simples.das,
                dasRestante: dasRestante,
                hibrido: hibrido,
                liquidoNovo: liquidoNovo,
                diferenca: hibrido - simples.das
            };
        }

        let hoje;
        if (input.regime === "presumido") {
            hoje = input.faturamento * taxas.pisCofinsPresumido;
        } else {
            const debitoHoje = input.faturamento * taxas.pisCofinsReal;
            const creditoHoje = input.gastos * taxas.pisCofinsReal;
            hoje = Math.max(0, debitoHoje - creditoHoje);
        }

        return {
            tipo: "geral",
            aliquotaNova: aliq,
            aliquotaCredito: aliquotaPadrao(),
            hoje: hoje,
            novo: liquidoNovo,
            diferenca: liquidoNovo - hoje
        };
    }

    function headline(calc) {
        const valor = money(Math.abs(calc.diferenca));
        if (Math.abs(calc.diferenca) < 0.5) {
            return calc.tipo === "simples"
                ? "Estimativa: o híbrido fica próximo do valor dentro do DAS"
                : "Estimativa: a carga mensal fica próxima da atual";
        }
        if (calc.diferenca > 0) {
            return calc.tipo === "simples"
                ? "Estimativa: aumento de " + valor + " por mês no híbrido"
                : "Estimativa: aumento de " + valor + " por mês em 2027";
        }
        return calc.tipo === "simples"
            ? "Estimativa: redução de " + valor + " por mês no híbrido"
            : "Estimativa: redução de " + valor + " por mês em 2027";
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
            const limite = calc.simples.acimaDoLimite
                ? " A receita anualizada passa do limite do Simples; a conta usa a última faixa só como referência."
                : "";
            comparison =
                "<div class=\"sim-compare\">" +
                    "<article class=\"card\"><p class=\"dept-name\">Dentro do DAS</p><h3>" + money(calc.dasDentro) + "</h3><p>Estimativa mensal do DAS, com ICMS ou ISS e PIS/Cofins no mesmo recolhimento.</p></article>" +
                    "<article class=\"card\"><p class=\"dept-name\">Simples híbrido</p><h3>" + money(calc.hibrido) + "</h3><p>DAS sem a parcela de PIS/Cofins, mais CBS e IBS por fora, líquidos de crédito.</p></article>" +
                "</div>" +
                destaque +
                "<p class=\"sim-meta\">" + calc.simples.anexo.nome + ", faixa " + calc.simples.faixa +
                ", alíquota efetiva de " + pct(calc.simples.aliquotaEfetiva) +
                " sobre a receita anualizada. Em 2027, só " + pct(calc.simples.pisCofins) +
                " do DAS sai do recolhimento; ICMS e ISS permanecem no DAS. Crédito sobre compras: " +
                pct(calc.aliquotaCredito) + ". A próxima janela de opção é março de 2027." + limite + "</p>";
        } else {
            comparison =
                "<div class=\"sim-compare\">" +
                    "<article class=\"card\"><p class=\"dept-name\">Hoje</p><h3>" + money(calc.hoje) + "</h3><p>Estimativa mensal de PIS e Cofins, líquida de créditos quando o regime permite.</p></article>" +
                    "<article class=\"card\"><p class=\"dept-name\">2027</p><h3>" + money(calc.novo) + "</h3><p>Estimativa mensal de CBS e IBS, líquida de créditos sobre compras.</p></article>" +
                "</div>" +
                "<p class=\"sim-meta\">A cobrança de CBS e IBS começa em 1º de março de 2027. Alíquota da venda neste perfil: " +
                pct(calc.aliquotaNova) + ". Crédito sobre compras: " + pct(calc.aliquotaCredito) + ".</p>";
        }

        const message = [
            "Olá, CCP. Quero analisar meu caso na reforma tributária.",
            "Regime atual: " + labels.regime[input.regime],
            "Atividade: " + labels.atividade[input.atividade],
            "Faturamento mensal: " + money(input.faturamento),
            "Gastos com crédito: " + money(input.gastos),
            "Vendas para: " + labels.vendas[input.vendas],
            calc.tipo === "simples"
                ? "Estimativa dentro do DAS: " + money(calc.dasDentro) + ". Estimativa no híbrido: " + money(calc.hibrido) + "."
                : "Estimativa hoje (PIS/Cofins): " + money(calc.hoje) + ". Estimativa 2027 (CBS/IBS): " + money(calc.novo) + ".",
            headline(calc) + "."
        ].join("\n");

        const base = (window.CCP_CONFIG && window.CCP_CONFIG.contato.whatsapp.url) || "https://wa.me/554891941981";

        result.hidden = false;
        result.innerHTML =
            "<div class=\"section-header\">" +
                "<p class=\"eyebrow\">Resultado estimado</p>" +
                "<h2 class=\"section-title\">" + headline(calc) + "</h2>" +
            "</div>" +
            comparison +
            "<ul class=\"sim-points\">" + points + "</ul>" +
            "<p class=\"sim-note\">Esta é uma estimativa para conversa inicial e não substitui a análise da CCP.</p>" +
            "<p class=\"sim-invite\">A CCP pode analisar este cenário com os números da sua empresa.</p>" +
            "<p class=\"sim-cta\"><a href=\"" + base + "?text=" + encodeURIComponent(message) + "\" class=\"btn btn-primary\" id=\"simulador-whatsapp\" target=\"_blank\" rel=\"noopener noreferrer\">Analisar meu caso com a CCP</a></p>";
    }

    function update() {
        const input = readForm();
        if (!input.regime || !input.atividade || !input.vendas || !(input.faturamento > 0) || !(input.gastos >= 0)) {
            result.hidden = true;
            result.innerHTML = "";
            return;
        }
        render(input, calculate(input));
    }

    form.addEventListener("input", update);
    form.addEventListener("change", update);
    update();
})();

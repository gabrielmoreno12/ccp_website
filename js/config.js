/**
 * Configurações centralizadas — CCP Soluções Contábeis (protótipo v2.0)
 *
 * WhatsApp e Instagram ficam somente neste arquivo.
 */

const CCP_CONFIG = {
    empresa: {
        nome: "CCP Soluções Contábeis",
        slogan: "Soluções contábeis para você e sua empresa",
        anosExperienciaTexto: "mais de 20 anos"
    },

    contato: {
        email: "admccpsolucoes@gmail.com",
        endereco: {
            rua: "Rua Ilha dos Corais, 60",
            bairro: "Vargem do Bom Jesus",
            cidade: "Florianópolis",
            estado: "SC",
            cep: "88056-597",
            completo: "Rua Ilha dos Corais, 60 - Vargem do Bom Jesus, Florianópolis/SC",
            mapsConsulta: "Rua Ilha dos Corais, 60, Vargem do Bom Jesus, Florianópolis - SC, 88056-597"
        },
        horario: {
            semana: "Segunda a Sexta: 8h às 18h",
            fimDeSemana: "Sábado e Domingo: Fechado"
        },
        whatsapp: {
            exibicao: "(48) 9194-1981",
            url: "https://wa.me/554891941981"
        },
        instagram: {
            handle: "@ccp_solucoescontabeis",
            url: "https://www.instagram.com/ccp_solucoescontabeis/"
        }
    },

    estatisticas: {
        clientesAtendidos: "500",
        anosExperiencia: "20",
        satisfacao: "100%"
    }
};

function aplicarContatos() {
    const { whatsapp, instagram, email } = CCP_CONFIG.contato;

    document.querySelectorAll("[data-ccp='whatsapp-display']").forEach((el) => {
        el.textContent = whatsapp.exibicao;
    });

    document.querySelectorAll("[data-ccp='whatsapp-link']").forEach((el) => {
        el.href = whatsapp.url;
    });

    document.querySelectorAll("[data-ccp='instagram-handle']").forEach((el) => {
        el.textContent = instagram.handle;
    });

    document.querySelectorAll("[data-ccp='instagram-link']").forEach((el) => {
        el.href = instagram.url;
    });

    document.querySelectorAll("[data-ccp='email']").forEach((el) => {
        if (el.tagName === "A") {
            el.href = "mailto:" + email;
            if (!el.dataset.keepLabel) {
                el.textContent = email;
            }
        } else {
            el.textContent = email;
        }
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", aplicarContatos);
} else {
    aplicarContatos();
}

window.CCP_CONFIG = CCP_CONFIG;
window.aplicarContatos = aplicarContatos;

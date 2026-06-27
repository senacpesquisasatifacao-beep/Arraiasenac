document.addEventListener("DOMContentLoaded", () => {
    const URL_GOOGLE_SHEETS = "https://script.google.com/macros/s/AKfycbxJPDZIlIs1BBJndK8b-RzDFIphmMdJsAJMUsG7SeA-H7qFd6wCcuvsHvNVmaFej_M/exec";

    const cards = document.querySelectorAll(".card");

    cards.forEach(card => {
        const nomeBrincadeira = card.getAttribute("data-brincadeira") || card.querySelector("h2").textContent.trim();
        const grupos = card.querySelectorAll(".avaliacao-grupo");
        
        let notasDoCard = { brincadeira: null, recepcao: null };

        grupos.forEach(grupo => {
            const textoTitulo = grupo.querySelector("h4").textContent.toLowerCase();
            let tipoAvaliacao = "";
            
            if (textoTitulo.includes("brincadeira")) {
                tipoAvaliacao = "brincadeira";
            } else if (textoTitulo.includes("recep") || textoTitulo.includes("recepção")) {
                tipoAvaliacao = "recepcao";
            }

            const estrelas = grupo.querySelectorAll(".star");

            estrelas.forEach(estrela => {
                estrela.addEventListener("click", () => {
                    const notaSelecionada = parseInt(estrela.getAttribute("data-value"));

                    estrelas.forEach(est => {
                        if (parseInt(est.getAttribute("data-value")) <= notaSelecionada) {
                            est.classList.add("active");
                        } else {
                            est.classList.remove("active");
                        }
                    });

                    if (tipoAvaliacao) {
                        notasDoCard[tipoAvaliacao] = notaSelecionada;
                    }

                    // Envia assim que o usuário preencher os dois quesitos do card
                    if (notasDoCard.brincadeira !== null && notasDoCard.recepcao !== null) {
                        
                        const dadosParaEnviar = {
                          brincadeira: nomeBrincadeira,
                          nota_brincadeira: notasDoCard.brincadeira,
                          nota_recepcao: notasDoCard.recepcao
                        };

                        fetch(URL_GOOGLE_SHEETS, {
                            method: "POST",
                            mode: "no-cors", 
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify(dadosParaEnviar)
                        })
                        .then(() => {
                            console.log(`Voto guardado para: ${nomeBrincadeira}`);
                            
                            // Pequeno efeito visual de sucesso no card
                            const cardBody = grupo.closest(".card-body");
                            if (cardBody) {
                                cardBody.style.transition = "background 0.3s";
                                cardBody.style.background = "#f0fdf4"; 
                                setTimeout(() => {
                                    cardBody.style.background = "#fffbeb"; 
                                }, 1000);
                            }

                            // Limpa o objeto para permitir novos votos se quiserem
                            notasDoCard = { brincadeira: null, recepcao: null };
                        })
                        .catch(erro => console.error("Erro ao enviar dados:", erro));
                    }
                });
            });
        });
    });
});
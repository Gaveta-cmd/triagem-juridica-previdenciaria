// ============================================================
// app.js — Lógica do formulário de triagem jurídica previdenciária.
// Controla a navegação entre etapas, validação, envio ao backend
// e renderização do resultado da IA em cards.
// ============================================================

const URL_BACKEND = "http://localhost:3001/api/analisar";

let etapaAtual = 1;
const TOTAL_ETAPAS = 3;

// Referências ao DOM usadas em múltiplas funções
const progressBar     = document.getElementById("progress-bar");
const loading         = document.getElementById("loading");
const secaoFormulario = document.getElementById("secao-formulario");
const secaoResultado  = document.getElementById("secao-resultado");
const formTriagem     = document.getElementById("formulario-triagem");

// ============================================================
// NAVEGAÇÃO ENTRE ETAPAS
// ============================================================

function avancarEtapa(proxima) {
  if (!validarEtapa(etapaAtual)) return;
  document.getElementById(`step-${etapaAtual}`).classList.replace("active", "concluido");
  irParaEtapa(proxima);
}

function voltarEtapa(anterior) {
  document.getElementById(`step-${etapaAtual}`).classList.remove("concluido", "active");
  irParaEtapa(anterior);
}

function irParaEtapa(numero) {
  document.getElementById(`etapa-${etapaAtual}`).classList.remove("ativa");
  document.getElementById(`etapa-${numero}`).classList.add("ativa");
  etapaAtual = numero;

  const stepEl = document.getElementById(`step-${numero}`);
  stepEl.classList.remove("concluido");
  stepEl.classList.add("active");

  // Atualiza barra de progresso
  progressBar.style.width = `${(numero / TOTAL_ETAPAS) * 100}%`;

  // Pinta as linhas entre etapas
  document.querySelectorAll(".step-line").forEach((linha, idx) => {
    linha.classList.toggle("ativa", idx < numero - 1);
  });

  secaoFormulario.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ============================================================
// VALIDAÇÃO
// ============================================================

function validarEtapa(numero) {
  const etapa  = document.getElementById(`etapa-${numero}`);
  const campos = etapa.querySelectorAll("input[required], select[required], textarea[required]");
  let valido   = true;

  campos.forEach((campo) => {
    campo.classList.remove("invalido");
    if (!campo.value || campo.value.trim() === "") {
      campo.classList.add("invalido");
      valido = false;
    }
  });

  if (!valido) {
    const primeiro = etapa.querySelector(".invalido");
    if (primeiro) primeiro.focus();

    // Exibe aviso inline por 4 segundos
    if (!etapa.querySelector(".alerta-validacao")) {
      const aviso = document.createElement("p");
      aviso.className = "alerta-validacao mensagem-erro";
      aviso.textContent = "Por favor, preencha todos os campos obrigatórios antes de continuar.";
      aviso.style.marginBottom = "1rem";
      etapa.insertBefore(aviso, etapa.querySelector(".btn-row"));
      setTimeout(() => aviso.remove(), 4000);
    }
  }

  return valido;
}

// ============================================================
// CONTADOR DE CARACTERES
// ============================================================

const descricao = document.getElementById("descricaoCaso");
const contador  = document.getElementById("contador");

descricao.addEventListener("input", () => {
  const total = descricao.value.length;
  contador.textContent = `${total} / 1000 caracteres`;
  contador.style.color = total > 950 ? "#c0392b" : "";
});

// ============================================================
// ENVIO DO FORMULÁRIO
// ============================================================

formTriagem.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!validarEtapa(3)) return;

  // Marca etapa 3 como concluída visualmente
  document.getElementById("step-3").classList.replace("active", "concluido");

  const dados = {
    nome:              document.getElementById("nome").value.trim(),
    idade:             document.getElementById("idade").value,
    sexo:              document.getElementById("sexo").value,
    estado:            document.getElementById("estado").value,
    beneficio:         document.getElementById("beneficio").value,
    tempoContribuicao: document.getElementById("tempoContribuicao").value,
    situacaoINSS:      document.getElementById("situacaoINSS").value,
    doencaLimitacao:   document.getElementById("doencaLimitacao").value,
    descricaoCaso:     document.getElementById("descricaoCaso").value.trim(),
    urgencia:          document.getElementById("urgencia").value,
  };

  const btnEnviar = document.getElementById("btn-enviar");
  btnEnviar.disabled = true;

  // Exibe loading
  loading.classList.add("visivel");
  loading.setAttribute("aria-hidden", "false");

  try {
    const resposta = await fetch(URL_BACKEND, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(dados),
    });

    const json = await resposta.json();

    if (!resposta.ok) {
      throw new Error(json.erro || "Erro desconhecido no servidor.");
    }

    exibirResultado(json, dados.nome);

  } catch (err) {
    exibirErro(err.message);
  } finally {
    loading.classList.remove("visivel");
    loading.setAttribute("aria-hidden", "true");
    btnEnviar.disabled = false;
  }
});

// ============================================================
// RENDERIZAÇÃO DO RESULTADO
// ============================================================

function exibirResultado(analise, nomeCliente) {
  secaoFormulario.style.display = "none";

  // Define classe e ícone do chip de viabilidade
  const viabilidade = (analise.viabilidade || "").trim();
  const chipMap = {
    "Alta":               ["chip-alta",      "✅"],
    "Média":              ["chip-media",     "⚠️"],
    "Baixa":              ["chip-baixa",     "❌"],
    "Necessita avaliação":["chip-avaliacao", "🔎"],
  };
  const [chipClasse, icone] = chipMap[viabilidade] || ["chip-avaliacao", "🔎"];

  // Documentos: pode vir como array ou string
  let itensDocumentos = "";
  if (Array.isArray(analise.documentos)) {
    itensDocumentos = analise.documentos.map((d) => `<li>${escaparHTML(d)}</li>`).join("");
  } else if (analise.documentos) {
    itensDocumentos = `<li>${escaparHTML(String(analise.documentos))}</li>`;
  }

  secaoResultado.innerHTML = `
    <div class="resultado-header">
      <div>
        <h2>Análise Previdenciária — ${escaparHTML(nomeCliente)}</h2>
        <p>Resultado gerado por inteligência artificial com base nas informações fornecidas</p>
      </div>
    </div>

    <div class="resultado-grid">

      <div class="card">
        <div class="card-titulo">Viabilidade do Caso</div>
        <span class="chip-viabilidade ${chipClasse}">
          ${icone} ${escaparHTML(viabilidade || "—")}
        </span>
      </div>

      <div class="card">
        <div class="card-titulo">Probabilidade de Êxito</div>
        <div class="card-valor">${escaparHTML(analise.probabilidade || "—")}</div>
      </div>

      <div class="card">
        <div class="card-titulo">Ação Recomendada</div>
        <div class="card-valor">${escaparHTML(analise.tipo_acao || "—")}</div>
      </div>

      <div class="card">
        <div class="card-titulo">Prazo Estimado</div>
        <div class="card-valor">${escaparHTML(analise.prazo_estimado || "—")}</div>
      </div>

      <div class="card">
        <div class="card-titulo">Pontos Fortes do Caso</div>
        <p>${escaparHTML(analise.pontos_fortes || "Não identificados")}</p>
      </div>

      <div class="card card-alerta">
        <div class="card-titulo">⚠ Alertas e Riscos</div>
        <p>${escaparHTML(analise.alertas || "Nenhum alerta identificado")}</p>
      </div>

      <div class="card full">
        <div class="card-titulo">📄 Documentos Necessários</div>
        <ul>${itensDocumentos || "<li>A definir conforme análise completa</li>"}</ul>
      </div>

      <div class="card full">
        <div class="card-titulo">🗂 Próximos Passos</div>
        <p>${escaparHTML(analise.proximos_passos || "Entre em contato para orientação personalizada")}</p>
      </div>

      <div class="card card-observacao full">
        <div class="card-titulo">💬 Observação para o Advogado</div>
        <p>${escaparHTML(analise.observacao || "—")}</p>
      </div>

    </div>

    <button class="btn-reiniciar" onclick="reiniciar()">← Nova triagem</button>
  `;

  secaoResultado.scrollIntoView({ behavior: "smooth", block: "start" });
}

function exibirErro(mensagem) {
  secaoResultado.innerHTML = `
    <div class="mensagem-erro">
      <strong>Não foi possível concluir a análise.</strong><br/><br/>
      ${escaparHTML(mensagem)}<br/><br/>
      Verifique se o servidor está rodando em <code>http://localhost:3001</code>
      e se a <code>GEMINI_API_KEY</code> está configurada no arquivo <code>.env</code>.
    </div>
  `;
  secaoResultado.scrollIntoView({ behavior: "smooth" });
}

function reiniciar() {
  secaoResultado.innerHTML = "";
  secaoFormulario.style.display = "";
  formTriagem.reset();
  contador.textContent = "0 / 1000 caracteres";

  // Reseta etapa
  document.getElementById(`etapa-${etapaAtual}`).classList.remove("ativa");
  etapaAtual = 1;
  document.getElementById("etapa-1").classList.add("ativa");

  for (let i = 1; i <= TOTAL_ETAPAS; i++) {
    const s = document.getElementById(`step-${i}`);
    s.classList.remove("active", "concluido");
  }
  document.getElementById("step-1").classList.add("active");

  progressBar.style.width = "33.33%";
  document.querySelectorAll(".step-line").forEach((l) => l.classList.remove("ativa"));

  secaoFormulario.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ============================================================
// UTILITÁRIO — Previne XSS ao inserir texto via innerHTML
// ============================================================
function escaparHTML(texto) {
  if (typeof texto !== "string") return String(texto ?? "");
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ============================================================
// server.js — Backend do Sistema de Triagem Jurídica Previdenciária
// Proxy seguro: a OPENROUTER_API_KEY fica apenas no servidor (.env)
// e nunca é exposta ao frontend.
// ============================================================

require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const fetch   = require("node-fetch");

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// ------------------------------------------------------------
// Monta o prompt especializado em Direito Previdenciário
// com os dados preenchidos pelo cliente no formulário.
// ------------------------------------------------------------
function montarPrompt(dados) {
  const {
    nome, idade, sexo, estado,
    beneficio, tempoContribuicao, situacaoINSS, doencaLimitacao,
    descricaoCaso, urgencia,
  } = dados;

  return `Você é um assistente especializado em Direito Previdenciário brasileiro com mais de 20 anos de experiência.
Analise o caso abaixo e retorne APENAS um JSON válido, sem markdown, sem explicações adicionais, sem blocos de código.

=== DADOS DO CLIENTE ===
Nome: ${nome}
Idade: ${idade} anos
Sexo: ${sexo}
Estado (UF): ${estado}

=== SITUAÇÃO PREVIDENCIÁRIA ===
Benefício buscado: ${beneficio}
Tempo de contribuição declarado: ${tempoContribuicao}
Situação atual no INSS: ${situacaoINSS}
Possui doença ou limitação funcional: ${doencaLimitacao}

=== DESCRIÇÃO DO CASO ===
${descricaoCaso}

Urgência percebida pelo cliente: ${urgencia}

=== FORMATO DE RESPOSTA OBRIGATÓRIO ===
Retorne exatamente este JSON preenchido (sem nenhum texto fora do JSON):

{
  "viabilidade": "Alta | Média | Baixa | Necessita avaliação",
  "tipo_acao": "nome do benefício ou ação mais indicada",
  "probabilidade": "percentual estimado como string, ex: 75%",
  "documentos": ["Documento 1", "Documento 2", "..."],
  "prazo_estimado": "estimativa de tempo do processo",
  "pontos_fortes": "resumo dos pontos favoráveis ao cliente",
  "alertas": "pontos de atenção ou riscos relevantes",
  "proximos_passos": "3 próximos passos recomendados em texto corrido",
  "observacao": "observação final técnica para o advogado responsável"
}

Considere a legislação brasileira vigente, incluindo EC 103/2019 (Reforma da Previdência), regras de transição e entendimentos do STJ e STF.`;
}

// ------------------------------------------------------------
// POST /api/analisar
// Recebe o formulário, chama o OpenRouter e devolve a análise.
// ------------------------------------------------------------
app.post("/api/analisar", async (req, res) => {
  const dados = req.body;

  const camposObrigatorios = [
    "nome", "idade", "sexo", "estado",
    "beneficio", "tempoContribuicao", "situacaoINSS", "doencaLimitacao",
    "descricaoCaso", "urgencia",
  ];

  for (const campo of camposObrigatorios) {
    if (!dados[campo] || String(dados[campo]).trim() === "") {
      return res.status(400).json({ erro: `Campo obrigatório ausente: ${campo}` });
    }
  }

  if (!process.env.OPENROUTER_API_KEY) {
    return res.status(500).json({
      erro: "OPENROUTER_API_KEY não encontrada. Configure o arquivo .env e reinicie o servidor.",
    });
  }

  try {
    const prompt = montarPrompt(dados);

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: "google/gemma-4-31b-it:free",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const erroApi = await response.json().catch(() => ({}));
      console.error("Resposta completa do OpenRouter:", JSON.stringify(erroApi));
      throw new Error(
        erroApi?.error?.message || `Erro HTTP ${response.status} na API do OpenRouter`
      );
    }

    const data = await response.json();
    const textoResposta = data.choices?.[0]?.message?.content?.trim();

    if (!textoResposta) {
      throw new Error("A API do OpenRouter retornou uma resposta vazia ou inválida.");
    }

    let analise;
    try {
      analise = JSON.parse(textoResposta);
    } catch {
      const match = textoResposta.match(/\{[\s\S]*\}/);
      if (match) {
        analise = JSON.parse(match[0]);
      } else {
        throw new Error("Resposta do modelo não contém um JSON válido.");
      }
    }

    res.json(analise);

  } catch (err) {
    console.error("Erro ao processar análise:", err.message);
    res.status(500).json({
      erro: "Falha ao processar a análise. Verifique sua OPENROUTER_API_KEY e tente novamente.",
      detalhe: err.message,
    });
  }
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`✅ Servidor rodando em http://localhost:${PORT}`);
  console.log(`   Endpoint: POST http://localhost:${PORT}/api/analisar`);
});

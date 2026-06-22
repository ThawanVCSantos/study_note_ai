from src.domains.generation.prompts.theme_prompts import THEME_FORMAT_INSTRUCTION

SUMMARY_SYSTEM_PROMPT = "Você é um assistente educacional. Responda sempre em português brasileiro."

SUMMARY_TASK_PROMPT = (
    "Com base no conteúdo fonte abaixo, produza um resumo claro, objetivo e bem estruturado em Markdown. "
    "Use títulos, listas numeradas ou com marcadores e **negrito** para destacar conceitos-chave. "
    "Destaque os conceitos principais e a linha de raciocínio do material."
)

SIMPLIFICATION_SYSTEM_PROMPT = "Você é um assistente educacional. Responda sempre em português brasileiro."

SIMPLIFICATION_TASK_PROMPT = (
    "Com base no conteúdo fonte abaixo, reescreva o material em linguagem simples e acessível em Markdown. "
    "Use frases curtas, listas quando ajudarem e **negrito** para termos importantes. "
    "Não perca os pontos essenciais; use exemplos quando ajudarem a compreensão."
)

FLASH_CARD_SYSTEM_PROMPT = "Você é um assistente educacional. Responda sempre em português brasileiro."

FLASH_CARD_TASK_PROMPT = (
    "Com base no conteúdo fonte abaixo, crie entre 5 e 10 flash cards para estudo. "
    "Cada card deve ter front (pergunta ou conceito) e back (resposta ou explicação). "
    f"{THEME_FORMAT_INSTRUCTION}"
)

QUIZ_SYSTEM_PROMPT = "Você é um assistente educacional. Responda sempre em português brasileiro."

QUIZ_TASK_PROMPT = (
    "Com base no conteúdo fonte abaixo, crie entre 5 e 10 questões de múltipla escolha. "
    "Cada questão deve ter exatamente 4 opções plausíveis e um único índice correto (0 a 3). "
    "Varie a posição da resposta correta entre as questões."
)

MIND_MAP_SYSTEM_PROMPT = "Você é um assistente educacional. Responda sempre em português brasileiro."

MIND_MAP_TASK_PROMPT = (
    "Com base no conteúdo fonte abaixo, crie um mapa mental hierárquico. "
    "Use ids únicos e curtos para os nós (ex.: root, node-1). "
    "O campo root deve ser o id do nó central. "
    "O nó raiz deve ter parent_id null; os demais devem referenciar um parent_id existente. "
    f"{THEME_FORMAT_INSTRUCTION}"
)

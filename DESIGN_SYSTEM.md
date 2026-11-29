# Design System — padrão de agência (lei para todas as alterações)

## 1. Anti-slop
- Proibido: gradientes roxo/azul genéricos, brilho neon, 3 cards idênticos lado a lado sem assimetria, excesso de ícones genéricos.
- Proibido copy clichê ("Eleve seu negócio", "Soluções inovadoras", "Transforme sua experiência"). Copy real, específica, seguindo docs/psicologia-viral-manual.txt.

## 2. Tipografia editorial
- Display com personalidade sem serifa (Syne ou Space Grotesk) + leitura limpa (Inter ou Plus Jakarta Sans). Nunca serifa (regra do projeto).
- Fontes via <link> do Google Fonts em src/routes/__root.tsx (não há index.html; @import remoto quebra o build).
- Títulos: tracking -0.03em, leading justo, forte contraste de escala com o corpo.

## 3. Grid e espaço negativo
- Seções com py-24 a py-32; grids de 12 colunas assimétricos (7/5, 8/4); quebras de ritmo intencionais.

## 4. Cor e superfícies
- Máximo 2 neutros base + 1 destaque forte, sempre via tokens em src/styles.css.
- Preto profundo #0E0E10 / off-white #F8F7F4; bordas 1px de baixa opacidade em vez de sombras pesadas.

## 5. Movimento
- Todo elemento interativo com hover e foco refinados: duration-500 ease-[cubic-bezier(0.22,1,0.36,1)].

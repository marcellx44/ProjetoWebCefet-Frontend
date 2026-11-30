import { createCn } from "cn/config"

// Ensina ao cn que os tamanhos de texto do Figma (index.css) são font-size, não cor
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display",
            "h1",
            "h3",
            "h4",
            "body-lg",
            "body-md",
            "body-sm",
            "label-md",
            "label-sm",
            "overline",
            "mono-data",
            "mono-md",
            "mono-sm",
            "mono-label",
          ],
        },
      ],
    },
  },
})

export function obterIniciais(nome: string): string {
  const nomeSplitado = nome.trim().split(/\s+/).filter(Boolean)
  const qtdPartes = nomeSplitado.length
  const iniciais = nomeSplitado.map((parte, index) => {
    if (index === 0 || index === qtdPartes - 1) {
      return parte[0].toUpperCase()
    }
    return ""
  })
  return iniciais.join("")
}

// Dates verified on each organizer's official site on 2026-12-06.
export type Feira = {
  slug: string;
  name: string;
  dates: string;
  startISO: string;
  endISO: string;
  venue: string;
  sector: string;
  officialUrl: string;
  angle: string;
  ideas: string[];
};

export const FEIRAS_2027: Feira[] = [
  {
    slug: "feicon-2027",
    name: "Feicon 2027",
    dates: "6 a 9 de abril de 2027",
    startISO: "2027-04-06",
    endISO: "2027-04-09",
    venue: "São Paulo Expo",
    sector: "construção civil e arquitetura",
    officialUrl: "https://www.feicon.com.br/",
    angle: "Lançamentos de produto, demonstrações técnicas e visitas de arquitetos e construtores pedem vídeo que mostre o material em uso, não só o stand.",
    ideas: ["Demonstração de produto filmada no stand", "Depoimentos de arquitetos e revendedores", "Aftermovie para o time comercial usar o ano todo", "Cortes verticais para Reels e LinkedIn durante a feira"],
  },
  {
    slug: "intermodal-2027",
    name: "Intermodal South America 2027",
    dates: "13 a 15 de abril de 2027",
    startISO: "2027-04-13",
    endISO: "2027-04-15",
    venue: "Distrito Anhembi",
    sector: "logística, transporte de cargas e comércio exterior",
    officialUrl: "https://www.intermodal.com.br/",
    angle: "Soluções logísticas são difíceis de mostrar em um stand. O vídeo leva a operação real para dentro da feira e registra as reuniões de negócio.",
    ideas: ["Vídeo da operação para rodar no telão do stand", "Entrevistas com diretores e parceiros", "Aftermovie com os principais encontros", "Teaser no dia seguinte para o LinkedIn"],
  },
  {
    slug: "hospitalar-2027",
    name: "Hospitalar 2027",
    dates: "18 a 21 de maio de 2027",
    startISO: "2027-05-18",
    endISO: "2027-05-21",
    venue: "São Paulo Expo",
    sector: "saúde, equipamentos e serviços hospitalares",
    officialUrl: "https://www.hospitalar.com/",
    angle: "Gestores de hospitais e clínicas decidem por confiança. Depoimentos e demonstrações claras de equipamentos convertem melhor que folhetos.",
    ideas: ["Demonstração de equipamentos com linguagem técnica correta", "Depoimentos de profissionais de saúde", "Cobertura de palestras e lançamentos", "Aftermovie para distribuidores e revendedores"],
  },
];

export function getFeira(slug: string) {
  return FEIRAS_2027.find((f) => f.slug === slug);
}

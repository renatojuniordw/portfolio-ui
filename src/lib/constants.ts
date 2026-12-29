/** Anos completos desde o primeiro cargo como desenvolvedor (MV, julho de 2017). */
export function getYearsOfExperience(now = new Date()): number {
  const months = (now.getFullYear() - 2017) * 12 + now.getMonth() - 6; // getMonth: julho = 6
  return Math.floor(months / 12);
}

export const SOCIALS = {
  personal: {
    insta: "https://instagram.com/renatobezerra.jr",
    linkedin: "https://linkedin.com/in/renato-bezerra",
    github: "https://github.com/renatojuniordw",
    email: "renato-bgs@live.com",
    site: "https://renatobezerra.com.br",
    whatsapp: "https://wa.me/5581986986332",
  },
  barraco: {
    insta: "https://instagram.com/seubarracoesperto",
    youtube: "https://www.youtube.com/@seubarracoesperto",
    tiktok: "https://www.tiktok.com/@seubarracoesperto",
  },
  unificando: {
    insta: "https://instagram.com/unificando.digital",
    site: "https://unificando.com.br",
    github: "https://github.com/Unificando",
    pdf: "https://pdf.unificando.com.br",
    radar: "https://radar.unificando.com.br",
    radarExtensao:
      "https://chromewebstore.google.com/detail/radar-unificando-%E2%80%94-an%C3%A1lis/kcbfealbhifapbhnlbajfgefafjiobdh",
  },
};

export const PROFILE = {
  name: "Renato Bezerra",
  fullName: "Renato Bezerra Gomes da Silva Junior",
  handle: "@renatobezerra.jr",
  title: "Engenheiro de Software | IA aplicada à engenharia de software e automação | Front-end (React, Angular, Next.js) | PCD",
  location: "Paulista, Pernambuco, Brasil",
  summary:
    `Sou Engenheiro de Software com mais de ${getYearsOfExperience()} anos de experiência em arquitetura de software, integração de sistemas e construção de aplicações escaláveis. Hoje minha atuação principal é IA aplicada à engenharia de software e automação de processos — agentes, RAG, engenharia de prompts, orquestração com n8n e integração de APIs, com atenção a segurança e arquitetura.\n\nEssa direção se apoia numa base sólida de front-end: anos com Angular, React e Next.js, da implementação técnica às decisões de arquitetura, desenho de solução e testes automatizados.\n\nAo longo da minha trajetória, participei do desenvolvimento de soluções de alto impacto para o setor petrolífero, atuando na construção de aplicações performáticas e orientadas às necessidades do negócio, com foco em qualidade, escalabilidade e experiência do usuário.\n\nTambém desenvolvo produtos independentes, explorando aplicações reais de IA, busca semântica, automação, processamento de dados e integração de sistemas — do desenho da arquitetura à implementação e operação.\n\nSou pós-graduado em Arquitetura de Software pela FIAP, estou cursando especialização em Processamento de Linguagem Natural pela UFG e possuo certificações Microsoft em HTML5, JavaScript e CSS3. Minha atuação combina uma base sólida em engenharia de software e front-end com foco atual em IA, automação, arquitetura e desenvolvimento de produtos digitais.`,
  pcdNote:
    "PCD: Deficiência física que não requer adaptações para a realização das atividades profissionais.",
};

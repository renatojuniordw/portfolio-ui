export interface Education {
  institution: string;
  degree: string;
  period: string;
  inProgress?: boolean;
}

export const EDUCATIONS: Education[] = [
  {
    institution: "UFG - Universidade Federal de Goiás",
    degree:
      "Pós-graduação Lato Sensu - Especialização, Processamento de Linguagem Natural",
    period: "Set 2026 - Set 2027",
    inProgress: true,
  },
  {
    institution: "FIAP",
    degree: "Pós-graduação Lato Sensu - Especialização, Software Architecture",
    period: "Abr 2023 - Mai 2024",
  },
  {
    institution: "FICR - Faculdade Imaculada Conceição do Recife",
    degree: "Graduação, Sistemas para Internet",
    period: "2017 - 2019",
  },
];

export interface Certification {
  name: string;
  issuer?: string;
  year?: string;
  description?: string;
}

export const CERTIFICATIONS: Certification[] = [
  {
    name: "Exam 480: Programming in HTML5 with JavaScript and CSS3",
    issuer: "Microsoft",
    description:
      "Prova sobre criação de páginas web: HTML5 estrutura o conteúdo, CSS3 define o visual e JavaScript cuida da interação. Descontinuada pela Microsoft em 2021.",
  },
  {
    name: "MTA: Introduction to Programming Using JavaScript",
    issuer: "Microsoft",
    year: "2019",
    description:
      "Certificação de entrada sobre os fundamentos de programação em JavaScript: variáveis, decisões, repetições, funções e interação com a página. O programa MTA foi encerrado em 2022.",
  },
];

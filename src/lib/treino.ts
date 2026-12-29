// Treino da semana (segunda = 0). Único arquivo a editar no dia a dia.
// `foto` é a pasta em public/treino/ com 0.jpg (início) e 1.jpg (fim).
// Fotos: github.com/yuhonas/free-exercise-db (domínio público).

export type Exercicio = {
  nome: string;
  series: number;
  reps: number;
  foto: string;
  reconhecer: string;
  movimento: string;
};

export type Dia = { curto: string; titulo: string; nota?: string; exercicios: Exercicio[] };

export const TREINO: Dia[] = [
  {
    curto: "Seg",
    titulo: "Quadríceps e panturrilha",
    exercicios: [
      {
        nome: "Leg press",
        series: 3,
        reps: 12,
        foto: "Leg_Press",
        reconhecer: "Plataforma inclinada com banco reclinado.",
        movimento: "Empurre a plataforma sem travar os joelhos.",
      },
      {
        nome: "Agachamento no hack",
        series: 3,
        reps: 12,
        foto: "Hack_Squat",
        reconhecer: "Trilhos inclinados e apoio para os ombros.",
        movimento: "Flexione os joelhos mantendo as costas apoiadas.",
      },
      {
        nome: "Cadeira extensora",
        series: 3,
        reps: 12,
        foto: "Leg_Extensions",
        reconhecer: "Banco com rolo à frente dos tornozelos.",
        movimento: "Estenda os joelhos sem dar impulso.",
      },
      {
        nome: "Cadeira adutora",
        series: 3,
        reps: 12,
        foto: "Thigh_Adductor",
        reconhecer: "Almofadas na parte interna das coxas.",
        movimento: "Aproxime os joelhos de forma controlada.",
      },
      {
        nome: "Panturrilha na máquina",
        series: 3,
        reps: 15,
        foto: "Standing_Calf_Raises",
        reconhecer: "Apoio para os ombros e plataforma para os pés.",
        movimento: "Eleve os calcanhares e desça devagar.",
      },
    ],
  },
  {
    curto: "Ter",
    titulo: "Peito e costas",
    exercicios: [
      {
        nome: "Supino reto",
        series: 3,
        reps: 12,
        foto: "Barbell_Bench_Press_-_Medium_Grip",
        reconhecer: "Banco horizontal e barra com anilhas.",
        movimento: "Empurre a barra para cima sem prender a respiração.",
      },
      {
        nome: "Puxada alta",
        series: 3,
        reps: 12,
        foto: "Wide-Grip_Lat_Pulldown",
        reconhecer: "Torre de pesos, banco e barra acima da cabeça.",
        movimento: "Puxe a barra em direção à parte superior do peito.",
      },
      {
        nome: "Supino inclinado",
        series: 3,
        reps: 12,
        foto: "Incline_Dumbbell_Press",
        reconhecer: "Banco inclinado, com halteres ou barra.",
        movimento: "Empurre os pesos para cima, com controle.",
      },
      {
        nome: "Remada baixa",
        series: 3,
        reps: 12,
        foto: "Seated_Cable_Rows",
        reconhecer: "Banco baixo, cabo horizontal e apoio para os pés.",
        movimento: "Puxe o pegador em direção ao abdômen.",
      },
      {
        nome: "Crucifixo na máquina (peck deck)",
        series: 3,
        reps: 12,
        foto: "Butterfly",
        reconhecer: "Banco com dois braços móveis laterais.",
        movimento: "Aproxime os braços à frente do peito.",
      },
      {
        nome: "Remada articulada",
        series: 3,
        reps: 12,
        foto: "Leverage_Iso_Row",
        reconhecer: "Máquina com apoio de peito e pegadores à frente.",
        movimento: "Puxe os pegadores em direção ao tronco.",
      },
    ],
  },
  {
    curto: "Qua",
    titulo: "Ombros e braços",
    exercicios: [
      {
        nome: "Desenvolvimento na máquina",
        series: 3,
        reps: 12,
        foto: "Machine_Shoulder_Military_Press",
        reconhecer: "Banco com encosto e pegadores acima dos ombros.",
        movimento: "Empurre os pegadores para cima sem arquear as costas.",
      },
      {
        nome: "Elevação lateral",
        series: 3,
        reps: 12,
        foto: "Side_Lateral_Raise",
        reconhecer: "Dois halteres, um em cada mão.",
        movimento: "Eleve os braços lateralmente até perto dos ombros.",
      },
      {
        nome: "Crucifixo inverso",
        series: 3,
        reps: 12,
        foto: "Reverse_Machine_Flyes",
        reconhecer: "Peck deck usado de frente para o encosto.",
        movimento: "Abra os braços para os lados sem encolher os ombros.",
      },
      {
        nome: "Rosca direta",
        series: 3,
        reps: 12,
        foto: "Barbell_Curl",
        reconhecer: "Barra reta ou W segurada com palmas para cima.",
        movimento: "Flexione os cotovelos sem balançar o tronco.",
      },
      {
        nome: "Rosca martelo",
        series: 3,
        reps: 12,
        foto: "Hammer_Curls",
        reconhecer: "Halteres com as palmas voltadas uma para a outra.",
        movimento: "Flexione os cotovelos mantendo a pegada neutra.",
      },
      {
        nome: "Tríceps na corda",
        series: 3,
        reps: 12,
        foto: "Triceps_Pushdown_-_Rope_Attachment",
        reconhecer: "Polia alta com corda de duas pontas.",
        movimento: "Estenda os cotovelos mantendo-os perto do corpo.",
      },
      {
        nome: "Tríceps na polia",
        series: 3,
        reps: 12,
        foto: "Triceps_Pushdown",
        reconhecer: "Polia alta com barra curta.",
        movimento: "Empurre a barra para baixo sem mover os ombros.",
      },
    ],
  },
  {
    curto: "Qui",
    titulo: "Posterior, glúteos e abdômen",
    exercicios: [
      {
        nome: "Mesa flexora",
        series: 3,
        reps: 12,
        foto: "Lying_Leg_Curls",
        reconhecer: "Banco horizontal com rolo atrás dos tornozelos.",
        movimento: "Dobre os joelhos aproximando os calcanhares dos glúteos.",
      },
      {
        nome: "Cadeira flexora",
        series: 3,
        reps: 12,
        foto: "Seated_Leg_Curl",
        reconhecer: "Banco com rolos sobre as coxas e atrás dos tornozelos.",
        movimento: "Dobre os joelhos puxando o rolo para baixo.",
      },
      {
        nome: "Elevação pélvica",
        series: 3,
        reps: 12,
        foto: "Barbell_Hip_Thrust",
        reconhecer: "Banco baixo ou máquina com apoio sobre o quadril.",
        movimento: "Eleve o quadril sem exagerar a curvatura lombar.",
      },
      {
        nome: "Cadeira abdutora",
        series: 3,
        reps: 15,
        foto: "Thigh_Abductor",
        reconhecer: "Almofadas na parte externa das coxas.",
        movimento: "Afaste os joelhos de forma controlada.",
      },
      {
        nome: "Panturrilha na máquina",
        series: 3,
        reps: 15,
        foto: "Standing_Calf_Raises",
        reconhecer: "Apoio para os ombros e plataforma para os pés.",
        movimento: "Eleve os calcanhares e desça devagar.",
      },
      {
        nome: "Abdominal na máquina",
        series: 3,
        reps: 15,
        foto: "Ab_Crunch_Machine",
        reconhecer: "Banco com apoio ou pegadores à frente dos ombros.",
        movimento: "Aproxime o tórax do quadril em movimento curto.",
      },
    ],
  },
  {
    curto: "Sex",
    titulo: "Peito e costas",
    exercicios: [
      {
        nome: "Supino inclinado",
        series: 3,
        reps: 12,
        foto: "Incline_Dumbbell_Press",
        reconhecer: "Banco inclinado, com halteres ou barra.",
        movimento: "Empurre os pesos para cima, com controle.",
      },
      {
        nome: "Puxada com pegada neutra",
        series: 3,
        reps: 12,
        foto: "V-Bar_Pulldown",
        reconhecer: "Polia alta com pegador de palmas frente a frente.",
        movimento: "Puxe o pegador em direção ao peito.",
      },
      {
        nome: "Supino na máquina",
        series: 3,
        reps: 12,
        foto: "Leverage_Chest_Press",
        reconhecer: "Banco com encosto e pegadores na altura do peito.",
        movimento: "Empurre os pegadores para a frente.",
      },
      {
        nome: "Remada articulada",
        series: 3,
        reps: 12,
        foto: "Leverage_Iso_Row",
        reconhecer: "Máquina com apoio de peito e pegadores à frente.",
        movimento: "Puxe os pegadores em direção ao tronco.",
      },
      {
        nome: "Crucifixo na máquina (peck deck)",
        series: 3,
        reps: 12,
        foto: "Butterfly",
        reconhecer: "Banco com dois braços móveis laterais.",
        movimento: "Aproxime os braços à frente do peito.",
      },
      {
        nome: "Remada unilateral",
        series: 3,
        reps: 12,
        foto: "One-Arm_Dumbbell_Row",
        reconhecer: "Halter e banco para apoiar mão e joelho.",
        movimento: "Puxe o halter em direção ao quadril.",
      },
    ],
  },
  {
    curto: "Sáb",
    titulo: "Descanso",
    nota: "Dia de recuperação.",
    exercicios: [],
  },
  {
    curto: "Dom",
    titulo: "Ciclismo",
    nota: "Pedal na intensidade que foi liberada para você.",
    exercicios: [],
  },
];

export const ORIENTACOES =
  "Ilustrações de referência: confirme a máquina, os ajustes e a execução com o instrutor. Respire normalmente, evite cargas máximas e falha muscular. Descanse 90–120 segundos ou mais se necessário. Se estiver retomando, comece com duas séries.";
